import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePrice } from '../data/test-data';

export interface CartItem {
  name: string;
  price: number;
}

export class ProductsPage extends BasePage {
  readonly productCards: Locator;
  readonly pageTitle: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly categorySidebar: Locator;
  readonly brandLinks: Locator;
  readonly cartModal: Locator;
  readonly productInformation: Locator;
  readonly quantityInput: Locator;
  readonly reviewNameInput: Locator;
  readonly reviewEmailInput: Locator;
  readonly reviewTextArea: Locator;
  readonly reviewSubmitButton: Locator;
  readonly recommendedProduct: Locator;

  constructor(page: Page) {
    super(page);
    this.productCards = page.locator('.features_items .product-image-wrapper');
    this.pageTitle = page.locator('.features_items .title, h2.title').first();
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.categorySidebar = page.locator('.category-products');
    this.brandLinks = page.locator('.brands_products a');
    this.cartModal = page.locator('#cartModal');
    this.productInformation = page.locator('.product-information');
    this.quantityInput = page.locator('#quantity');
    this.reviewNameInput = page.locator('#name');
    this.reviewEmailInput = page.locator('#email');
    this.reviewTextArea = page.locator('#review');
    this.reviewSubmitButton = page.locator('#button-review');
    this.recommendedProduct = page.locator('.recommended_items .item.active .productinfo').first();
  }

  async open(): Promise<void> {
    await this.goto('/products');
    await expect(this.productCards.first()).toBeVisible({ timeout: 20_000 });
  }

  isOnProductsPage(): boolean {
    return this.page.url().includes('/products');
  }

  async expectOnProductDetailPage(): Promise<void> {
    await expect(this.page).toHaveURL(/product_details/);
  }

  async expectCategorySidebarVisible(): Promise<void> {
    await expect(this.categorySidebar).toBeVisible();
  }

  async searchFor(keyword: string): Promise<void> {
    await this.page.goto(`https://automationexercise.com/products?search=${encodeURIComponent(keyword)}`, {
      waitUntil: 'domcontentloaded',
      timeout: 30_000,
    });
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page.locator('.features_items .title, h2.title').first()).toBeVisible({ timeout: 20_000 });
    await this.searchInput.press('Enter');
  }

  async getProductNames(): Promise<string[]> {
    return (await this.productCards.locator('.productinfo p').allTextContents()).map((text) => text.trim());
  }

  async openProduct(index: number): Promise<void> {
    const card = this.productCards.nth(index);
    await expect(card.locator('.productinfo p')).toBeVisible({ timeout: 20_000 });
    await card.locator('a[href^="/product_details"]').click({ timeout: 20_000 });
    await expect(this.page).toHaveURL(/product_details/, { timeout: 20_000 });
  }

  /** Adds a listed product and returns what was added so the cart can be verified later. */
  async addProductToCart(index: number): Promise<CartItem> {
    const card = this.productCards.nth(index);
    const nameLocator = card.locator('.productinfo p');
    const priceLocator = card.locator('.productinfo h2');
    await expect(nameLocator).toBeVisible({ timeout: 20_000 });
    await expect(priceLocator).toBeVisible({ timeout: 20_000 });
    const name = (await nameLocator.innerText()).trim();
    const price = parsePrice(await priceLocator.innerText());
    await card.hover();
    await this.addToCartAndWait(card.locator('.product-overlay a.add-to-cart'));
    return { name, price };
  }

  async addRecommendedProductToCart(): Promise<CartItem> {
    const name = (await this.recommendedProduct.locator('p').innerText()).trim();
    const price = parsePrice(await this.recommendedProduct.locator('h2').innerText());
    await this.addToCartAndWait(this.recommendedProduct.locator('a.add-to-cart'));
    return { name, price };
  }

  async expectDetailVisible(details: string[]): Promise<void> {
    await expect(this.productInformation).toBeVisible();
    const labels: Record<string, string> = {
      category: 'Category:',
      availability: 'Availability:',
      condition: 'Condition:',
      brand: 'Brand:',
    };
    for (const detail of details) {
      const key = detail.toLowerCase();
      if (key === 'name') await expect(this.productInformation.locator('h2')).toBeVisible();
      else if (key === 'price') await expect(this.productInformation.locator('span span').first()).toBeVisible();
      else await expect(this.productInformation.getByText(labels[key])).toBeVisible();
    }
  }

  async getDetailUnitPrice(): Promise<number> {
    return parsePrice(await this.productInformation.locator('span span').first().innerText());
  }

  async setQuantity(quantity: number): Promise<void> {
    await this.quantityInput.fill(String(quantity));
  }

  async submitReview(name: string, email: string, text: string): Promise<void> {
    await this.reviewNameInput.fill(name);
    await this.reviewEmailInput.fill(email);
    await this.reviewTextArea.fill(text);
    await this.reviewSubmitButton.click();
  }

  async openCategory(category: string, subCategory: string): Promise<void> {
    await this.categorySidebar.locator(`a[href="#${category}"]`).click();
    await this.page.locator(`#${category} a`, { hasText: subCategory }).first().click();
    await expect(this.productCards.first()).toBeVisible({ timeout: 20_000 });
  }

  async selectBrand(brand: string): Promise<void> {
    for (let attempt = 0; attempt < 3; attempt++) {
      await this.brandLinks.filter({ hasText: brand }).first().click({ timeout: 20_000 });
      try {
        await expect(this.productCards.first()).toBeVisible({ timeout: 15_000 });
        return;
      } catch (error) {
        if (attempt === 2) throw error;
        await this.goto('/products');
        await this.page.waitForTimeout(1_000 * (attempt + 1));
      }
    }
  }
}
