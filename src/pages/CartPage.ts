import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePrice } from '../data/test-data';

export class CartPage extends BasePage {
  readonly cartRows: Locator;
  readonly emptyCartMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.cartRows = page.locator('#cart_info_table tbody tr');
    this.emptyCartMessage = page.locator('#empty_cart');
  }

  async open(): Promise<void> {
    await this.headerCartLink.click();
  }

  async proceedToCheckout(): Promise<void> {
    await expect(this.cartRows.locator('.cart_description h4 a').first()).toBeVisible({ timeout: 20_000 });
    const checkoutButton = this.page.locator('a.check_out');
    await this.waitForJQueryHandler(checkoutButton, 'click');
    await checkoutButton.click();
  }

  async getProductNames(): Promise<string[]> {
    const productLinks = this.cartRows.locator('.cart_description h4 a');
    await expect(productLinks.first()).toBeVisible({ timeout: 20_000 });
    return (await productLinks.allTextContents()).map((text) => text.trim());
  }

  async expectProductsInCart(names: string[]): Promise<void> {
    const productLinks = this.cartRows.locator('.cart_description h4 a');
    await expect(productLinks).toHaveCount(names.length, { timeout: 20_000 });
    const namesInCart = (await productLinks.allTextContents()).map((text) => text.trim());
    for (const name of names) expect(namesInCart).toContain(name);
  }

  async expectRowTotalsCorrect(): Promise<void> {
    const rowCount = await this.cartRows.count();
    expect(rowCount).toBeGreaterThan(0);
    for (let i = 0; i < rowCount; i++) {
      const row = this.cartRows.nth(i);
      const price = parsePrice(await row.locator('.cart_price p').innerText());
      const quantity = Number(await row.locator('.cart_quantity button').innerText());
      const total = parsePrice(await row.locator('.cart_total_price').innerText());
      expect(total).toBe(price * quantity);
    }
  }

  async getFirstQuantity(): Promise<number> {
    return Number(await this.cartRows.first().locator('.cart_quantity button').innerText());
  }

  async getFirstTotal(): Promise<number> {
    return parsePrice(await this.cartRows.first().locator('.cart_total_price').innerText());
  }

  async removeFirstProduct(): Promise<void> {
    const initialCount = await this.cartRows.count();
    await this.cartRows.first().locator('.cart_quantity_delete').click();
    await expect(this.cartRows).toHaveCount(Math.max(0, initialCount - 1), { timeout: 20_000 });
  }

  async expectCartEmpty(): Promise<void> {
    await expect(this.emptyCartMessage).toBeVisible();
  }
}
