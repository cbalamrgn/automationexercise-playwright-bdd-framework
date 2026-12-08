import { APIRequestContext } from '@playwright/test';
import { UserData } from '../data/test-data';

export interface ApiResult {
  httpStatus: number;
  /** The site returns HTTP 200 and puts the real status in the body. */
  responseCode?: number;
  message?: string;
  body: any;
}

export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    public baseUrl: string,
  ) {}

  private async toResult(res: Awaited<ReturnType<APIRequestContext['get']>>): Promise<ApiResult> {
    const text = await res.text();
    let body: any = {};
    try {
      body = JSON.parse(text);
    } catch {
      body = { raw: text };
    }
    return { httpStatus: res.status(), responseCode: body.responseCode, message: body.message, body };
  }

  private async sendOnce(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    form?: Record<string, string>,
  ): Promise<ApiResult> {
    const url = `${this.baseUrl}${path}`;
    switch (method) {
      case 'GET':
        return this.toResult(await this.request.get(url, { params: form, timeout: 30_000 }));
      case 'POST':
        return this.toResult(await this.request.post(url, { form, timeout: 30_000 }));
      case 'PUT':
        return this.toResult(await this.request.put(url, { form, timeout: 30_000 }));
      case 'DELETE':
        return this.toResult(await this.request.delete(url, { form, timeout: 30_000 }));
    }
  }

  async send(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    form?: Record<string, string>,
  ): Promise<ApiResult> {
    for (let attempt = 1; attempt <= 3; attempt++) {
      const result = await this.sendOnce(method, path, form);
      const overloaded = result.httpStatus === 503;
      const nonJsonGet = method === 'GET' && result.responseCode === undefined;
      if ((!overloaded && !nonJsonGet) || attempt === 3) return result;
      await new Promise<void>((resolve) => setTimeout(resolve, attempt * 1500));
    }

    throw new Error('Unreachable');
  }

  userPayload(u: UserData): Record<string, string> {
    return {
      name: u.name,
      email: u.email,
      password: u.password,
      title: u.title,
      birth_date: u.day,
      birth_month: u.month,
      birth_year: u.year,
      firstname: u.firstName,
      lastname: u.lastName,
      company: u.company,
      address1: u.address,
      address2: u.address2,
      country: u.country,
      zipcode: u.zipcode,
      state: u.state,
      city: u.city,
      mobile_number: u.mobile,
    };
  }

  createAccount(u: UserData) {
    return this.send('POST', '/createAccount', this.userPayload(u));
  }

  deleteAccount(u: Pick<UserData, 'email' | 'password'>) {
    return this.send('DELETE', '/deleteAccount', { email: u.email, password: u.password });
  }
}
