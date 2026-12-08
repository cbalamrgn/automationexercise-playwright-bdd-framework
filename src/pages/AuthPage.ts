import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { UserData } from '../data/test-data';

export class AuthPage extends BasePage {
  readonly signupNameInput: Locator;
  readonly signupEmailInput: Locator;
  readonly signupButton: Locator;
  readonly loginEmailInput: Locator;
  readonly loginPasswordInput: Locator;
  readonly loginButton: Locator;
  readonly maleTitleRadio: Locator;
  readonly femaleTitleRadio: Locator;
  readonly passwordInput: Locator;
  readonly dayDropdown: Locator;
  readonly monthDropdown: Locator;
  readonly yearDropdown: Locator;
  readonly newsletterCheckbox: Locator;
  readonly offersCheckbox: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly companyInput: Locator;
  readonly addressInput: Locator;
  readonly address2Input: Locator;
  readonly countryDropdown: Locator;
  readonly stateInput: Locator;
  readonly cityInput: Locator;
  readonly zipcodeInput: Locator;
  readonly mobileInput: Locator;
  readonly createAccountButton: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.signupNameInput = page.locator('[data-qa="signup-name"]');
    this.signupEmailInput = page.locator('[data-qa="signup-email"]');
    this.signupButton = page.locator('[data-qa="signup-button"]');
    this.loginEmailInput = page.locator('[data-qa="login-email"]');
    this.loginPasswordInput = page.locator('[data-qa="login-password"]');
    this.loginButton = page.locator('[data-qa="login-button"]');
    this.maleTitleRadio = page.locator('#id_gender1');
    this.femaleTitleRadio = page.locator('#id_gender2');
    this.passwordInput = page.locator('[data-qa="password"]');
    this.dayDropdown = page.locator('[data-qa="days"]');
    this.monthDropdown = page.locator('[data-qa="months"]');
    this.yearDropdown = page.locator('[data-qa="years"]');
    this.newsletterCheckbox = page.locator('#newsletter');
    this.offersCheckbox = page.locator('#optin');
    this.firstNameInput = page.locator('[data-qa="first_name"]');
    this.lastNameInput = page.locator('[data-qa="last_name"]');
    this.companyInput = page.locator('[data-qa="company"]');
    this.addressInput = page.locator('[data-qa="address"]');
    this.address2Input = page.locator('[data-qa="address2"]');
    this.countryDropdown = page.locator('[data-qa="country"]');
    this.stateInput = page.locator('[data-qa="state"]');
    this.cityInput = page.locator('[data-qa="city"]');
    this.zipcodeInput = page.locator('[data-qa="zipcode"]');
    this.mobileInput = page.locator('[data-qa="mobile_number"]');
    this.createAccountButton = page.locator('[data-qa="create-account"]');
    this.continueButton = page.locator('[data-qa="continue-button"]');
  }

  async openLoginPage(): Promise<void> {
    if (!this.page.url().includes('/login')) {
      await this.headerLoginLink.click();
      await expect(this.page).toHaveURL(/\/login(?:\/)?(?:\?|$)/, { timeout: 20_000 });
    }
  }

  async expectOnLoginPage(): Promise<void> {
    await expect
      .poll(
        () => this.page.url().match(/\/login(?:\/)?(?:\?|$)/) !== null,
        { timeout: 30_000, intervals: [500, 1_000, 2_000] },
      )
      .toBe(true);
  }

  async startSignup(name: string, email: string): Promise<void> {
    await this.fillSignupDetails(name, email);
    await this.signupButton.click();
  }

  async fillSignupDetails(name: string, email: string): Promise<void> {
    await this.signupNameInput.fill(name);
    await this.signupEmailInput.fill(email);
  }

  async login(email: string, password: string): Promise<void> {
    await this.openLoginPage();
    await this.loginEmailInput.fill(email);
    await this.loginPasswordInput.fill(password);
    await this.loginButton.click();
  }

  async fillAccountInfo(
    user: Pick<UserData, 'title' | 'password' | 'day' | 'month' | 'year'>,
    subscribeNewsletter = true,
    receiveOffers = true,
  ): Promise<void> {
    await (user.title === 'Mr' ? this.maleTitleRadio : this.femaleTitleRadio).check();
    await this.passwordInput.fill(user.password);
    await this.dayDropdown.selectOption(user.day);
    await this.monthDropdown.selectOption({ label: user.month });
    await this.yearDropdown.selectOption(user.year);
    if (subscribeNewsletter) await this.newsletterCheckbox.check();
    if (receiveOffers) await this.offersCheckbox.check();
  }

  async fillAddress(
    user: Pick<UserData, 'firstName' | 'lastName' | 'company' | 'address' | 'country' | 'state' | 'city' | 'zipcode' | 'mobile'> &
      Partial<Pick<UserData, 'address2'>>,
  ): Promise<void> {
    await this.firstNameInput.fill(user.firstName);
    await this.lastNameInput.fill(user.lastName);
    await this.companyInput.fill(user.company);
    await this.addressInput.fill(user.address);
    await this.address2Input.fill(user.address2 ?? '');
    await this.countryDropdown.selectOption({ label: user.country });
    await this.stateInput.fill(user.state);
    await this.cityInput.fill(user.city);
    await this.zipcodeInput.fill(user.zipcode);
    await this.mobileInput.fill(user.mobile);
  }

  async clickCreateAccount(): Promise<void> {
    await this.createAccountButton.click();
  }

  /** Full UI registration, starting from any page. */
  async registerNewUser(user: UserData): Promise<void> {
    await this.openLoginPage();
    await this.startSignup(user.name, user.email);
    await this.fillAccountInfo(user);
    await this.fillAddress(user);
    await this.clickCreateAccount();
    await expect(this.page.getByText('ACCOUNT CREATED!')).toBeVisible();
    await this.continueButton.click();
  }

  async expectLoggedInAs(name: string): Promise<void> {
    await expect(async () => {
      await this.reloadIfSiteOverloaded();
      await expect(this.page.getByText(`Logged in as ${name}`)).toBeVisible({ timeout: 5_000 });
    }).toPass({ timeout: 30_000 });
  }
}
