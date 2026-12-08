import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { PaymentData, UserData } from '../data/test-data';

export class CheckoutPage extends BasePage {
  readonly deliveryAddressBox: Locator;
  readonly billingAddressBox: Locator;
  readonly orderReview: Locator;
  readonly commentTextArea: Locator;
  readonly nameOnCardInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cvcInput: Locator;
  readonly expiryMonthInput: Locator;
  readonly expiryYearInput: Locator;
  readonly payButton: Locator;
  readonly orderPlacedTitle: Locator;

  constructor(page: Page) {
    super(page);
    this.deliveryAddressBox = page.locator('#address_delivery');
    this.billingAddressBox = page.locator('#address_invoice');
    this.orderReview = page.locator('#cart_info');
    this.commentTextArea = page.locator('textarea[name="message"]');
    this.nameOnCardInput = page.locator('[data-qa="name-on-card"]');
    this.cardNumberInput = page.locator('[data-qa="card-number"]');
    this.cvcInput = page.locator('[data-qa="cvc"]');
    this.expiryMonthInput = page.locator('[data-qa="expiry-month"]');
    this.expiryYearInput = page.locator('[data-qa="expiry-year"]');
    this.payButton = page.locator('[data-qa="pay-button"]');
    this.orderPlacedTitle = page.locator('[data-qa="order-placed"]');
  }

  async enterComment(text: string): Promise<void> {
    await this.commentTextArea.fill(text);
  }

  async expectAddress(kind: 'delivery' | 'billing', user: UserData): Promise<void> {
    const box = kind === 'delivery' ? this.deliveryAddressBox : this.billingAddressBox;
    const parts = [user.firstName, user.lastName, user.company, user.address, user.city, user.state, user.zipcode, user.country, user.mobile];
    for (const part of parts) {
      await expect(box).toContainText(part);
    }
  }

  async expectReviewContainsProducts(names: string[]): Promise<void> {
    const text = await this.orderReview.innerText();
    for (const name of names) expect(text).toContain(name);
  }

  async pay(payment: PaymentData): Promise<void> {
    await this.fillPayment(payment);
    await Promise.all([
      this.page.waitForURL(/payment_done|order/, { timeout: 30_000 }).catch(() => undefined),
      this.payButton.click({ timeout: 20_000 }),
    ]);
  }

  async fillPayment(payment: PaymentData): Promise<void> {
    await this.nameOnCardInput.fill(payment.nameOnCard);
    await this.cardNumberInput.fill(payment.cardNumber);
    await this.cvcInput.fill(payment.cvc);
    await this.expiryMonthInput.fill(payment.expiryMonth);
    await this.expiryYearInput.fill(payment.expiryYear);
  }

  async expectOrderConfirmed(): Promise<void> {
    await expect(
      this.orderPlacedTitle
        .or(this.page.getByText(/order placed|placed successfully/i))
        .first(),
    ).toBeVisible({ timeout: 30_000 });
  }

  /** The success flash can disappear quickly, so the confirmation page title is accepted too. */
  async expectOrderPlacedMessage(text: string): Promise<void> {
    await expect(this.orderPlacedTitle.or(this.page.getByText(text))).toBeVisible();
  }
}
