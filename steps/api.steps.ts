import { expect } from '@playwright/test';
import { buildUser } from '../src/data/test-data';
import { Given, When, Then } from './fixtures';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

Given('the base URL is {string}', async ({ api }, url: string) => {
  api.baseUrl = url;
});

Given('a user account exists through the API', async ({ api, ctx }) => {
  ctx.user = buildUser();
  const res = await api.createAccount(ctx.user);
  expect(res.responseCode, 'user creation through API').toBe(201);
});

When('the client sends a {word} request to {string}', async ({ api, ctx }, method: string, path: string) => {
  ctx.response = await api.send(method as Method, path);
});

When(
  'the client sends a POST request to {string} with parameter search_product {string}',
  async ({ api, ctx }, path: string, term: string) => {
    ctx.response = await api.send('POST', path, { search_product: term });
  },
);

When('the client sends a POST request to {string} without parameters', async ({ api, ctx }, path: string) => {
  ctx.response = await api.send('POST', path);
});

When('the client sends a POST request to {string} with the valid email and password', async ({ api, ctx }, path: string) => {
  ctx.response = await api.send('POST', path, { email: ctx.user!.email, password: ctx.user!.password });
});

When('the client sends a POST request to {string} with only a password', async ({ api, ctx }, path: string) => {
  ctx.response = await api.send('POST', path, { password: 'Test@1234' });
});

When('the client sends a POST request to {string} with an invalid email and password', async ({ api, ctx }, path: string) => {
  ctx.response = await api.send('POST', path, { email: 'no.such.user@example.com', password: 'Wrong@123' });
});

When('the client sends a POST request to {string} with a unique user payload', async ({ api, ctx }, path: string) => {
  ctx.user = buildUser();
  ctx.response = await api.send('POST', path, api.userPayload(ctx.user));
});

When('the client sends a DELETE request to {string} with the email and password', async ({ api, ctx }, path: string) => {
  ctx.response = await api.send('DELETE', path, { email: ctx.user!.email, password: ctx.user!.password });
});

When('the client sends a PUT request to {string} with changed details', async ({ api, ctx }, path: string) => {
  ctx.user = { ...ctx.user!, company: 'Updated QA Labs', city: 'Chennai' };
  ctx.response = await api.send('PUT', path, api.userPayload(ctx.user));
});

When("the client sends a GET request to {string} with the user's email", async ({ api, ctx }, path: string) => {
  ctx.response = await api.send('GET', path, { email: ctx.user!.email });
});

Then('the response status code is {int}', async ({ ctx }, status: number) => {
  expect(ctx.response!.httpStatus).toBe(status);
});

Then('the response code in the body is {int}', async ({ ctx }, code: number) => {
  expect(ctx.response!.responseCode, `API body: ${JSON.stringify(ctx.response!.body).slice(0, 300)}`).toBe(code);
});

Then('the response message is {string}', async ({ ctx }, message: string) => {
  expect(ctx.response!.message).toBe(message);
});

Then('the response body contains a non-empty {string} array', async ({ ctx }, key: string) => {
  const list = ctx.response!.body[key];
  expect(Array.isArray(list)).toBe(true);
  expect(list.length).toBeGreaterThan(0);
});

Then('the response body contains a {string} array related to {string}', async ({ ctx }, key: string, term: string) => {
  const list: unknown[] = ctx.response!.body[key];
  expect(list.length).toBeGreaterThan(0);
  expect(list.some((p) => JSON.stringify(p).toLowerCase().includes(term.toLowerCase()))).toBe(true);
});

Then('the response body contains the registered name and email', async ({ ctx }) => {
  const user = ctx.response!.body.user;
  expect(user.name).toBe(ctx.user!.name);
  expect(user.email).toBe(ctx.user!.email);
});
