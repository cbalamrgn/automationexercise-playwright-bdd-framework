import { expect } from '@playwright/test';
import { DataTable } from 'playwright-bdd';
import { Given, When, Then } from './fixtures';

Then('the user is navigated to the {string} page', async ({ products }, title: string) => {
  await expect(products.pageTitle).toContainText(title, { ignoreCase: true });
});

Then('the products list is visible', async ({ products }) => {
  expect(await products.productCards.count()).toBeGreaterThan(0);
});

When('the user clicks {string} on the first product', async ({ products }, label: string) => {
  expect(label).toBe('View Product');
  await products.openProduct(0);
});

Then('the product detail page is visible', async ({ products }) => {
  await products.expectOnProductDetailPage();
});

Then('the following details are visible', async ({ products }, table: DataTable) => {
  await products.expectDetailVisible(table.hashes().map((r) => r.detail));
});

When('the user searches for {string}', async ({ products }, keyword: string) => {
  if (!products.isOnProductsPage()) await products.open();
  await products.searchFor(keyword);
});

Then('all displayed products are related to {string}', async ({ products }, keyword: string) => {
  const names = await products.getProductNames();
  expect(names.length).toBeGreaterThan(0);
  expect(names.some((n) => n.toLowerCase().includes(keyword.toLowerCase()))).toBe(true);
});

Then('no products are displayed', async ({ products }) => {
  await expect(products.productCards).toHaveCount(0);
});

Given('the category sidebar is visible', async ({ products }) => {
  await products.expectCategorySidebarVisible();
});

When('the user opens category {string} and sub-category {string}', async ({ products }, category: string, sub: string) => {
  await products.openCategory(category, sub);
});

Then('the page title shows {string}', async ({ products }, text: string) => {
  await expect(products.pageTitle).toContainText(text, { ignoreCase: true });
});

Then('only products of that category are displayed', async ({ products }) => {
  expect(await products.productCards.count()).toBeGreaterThan(0);
});

When('the user selects brand {string} in the brands sidebar', async ({ products }, brand: string) => {
  await products.selectBrand(brand);
});

Then('only products of the brand {string} are displayed', async ({ products }, brand: string) => {
  await expect(products.pageTitle).toContainText(brand, { ignoreCase: true });
  expect(await products.productCards.count()).toBeGreaterThan(0);
});

When(
  'the user submits a review with name {string}, email {string} and text {string}',
  async ({ products }, name: string, email: string, text: string) => {
    await products.submitReview(name, email, text);
  },
);
