import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ContactPage extends BasePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly subjectInput: Locator;
  readonly messageTextArea: Locator;
  readonly fileInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.locator('[data-qa="name"]');
    this.emailInput = page.locator('[data-qa="email"]');
    this.subjectInput = page.locator('[data-qa="subject"]');
    this.messageTextArea = page.locator('[data-qa="message"]');
    this.fileInput = page.locator('input[name="upload_file"]');
    this.submitButton = page.locator('[data-qa="submit-button"]');
  }

  async fillForm(details: { name: string; email: string; subject: string; message: string }): Promise<void> {
    await this.nameInput.fill(details.name);
    await this.emailInput.fill(details.email);
    await this.subjectInput.fill(details.subject);
    await this.messageTextArea.fill(details.message);
  }

  async uploadFile(path: string): Promise<void> {
    await this.fileInput.setInputFiles(path);
  }

  async submitAcceptingAlert(): Promise<void> {
    await this.waitForJQueryHandler(this.page.locator('#contact-us-form'), 'submit');
    const dialogPromise = this.page.waitForEvent('dialog', { timeout: 10_000 });
    const clickPromise = this.submitButton.click();
    clickPromise.catch(() => undefined);
    const dialog = await dialogPromise;
    const dialogType = dialog.type();
    const dialogMessage = dialog.message();
    await dialog.accept();
    await clickPromise;
    await this.page.waitForLoadState('domcontentloaded');
    expect(dialogType, 'contact form confirmation type').toBe('confirm');
    expect(dialogMessage, 'contact form confirmation prompt').toBe('Press OK to proceed!');
  }
}
