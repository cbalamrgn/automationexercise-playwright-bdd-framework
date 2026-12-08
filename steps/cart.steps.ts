import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';

When('the user adds the first product to the cart', async ({ products, ctx }) => {
  await products.open();
  ctx.cartItems.push(await products.addProductToCart(0));
});

When('the user adds the second product to the cart', async ({ products, ctx }) => {
  ctx.cartItems.push(await products.addProductToCart(1));
});

When('the user adds products to the cart', async ({ products, base, ctx }) => {
  await products.open();
  ctx.cartItems.push(await products.addProductToCart(0));
  await base.clickByName('Continue Shopping');
  ctx.cartItems.push(await products.addProductToCart(1));
  await base.clickByName('Continue Shopping');
});

Given('the cart contains one product', async ({ products, base, ctx }) => {
  await products.open();
  ctx.cartItems.push(await products.addProductToCart(0));
  await base.clickByName('View Cart');
});

Then('both products are displayed in the cart', async ({ cart, ctx }) => {
  expect(ctx.cartItems).toHaveLength(2);
  await cart.expectProductsInCart(ctx.cartItems.map((i) => i.name));
});

Then('the price, quantity and total of each product are correct', async ({ cart }) => {
  await cart.expectRowTotalsCorrect();
});

When('the user opens the detail page of the first product', async ({ products, ctx }) => {
  await products.open();
  await products.openProduct(0);
  ctx.unitPrice = await products.getDetailUnitPrice();
});

When('the user sets the quantity to {int}', async ({ products, ctx }, qty: number) => {
  ctx.quantity = qty;
  await products.setQuantity(qty);
});

Then('the product is displayed in the cart with quantity {int}', async ({ cart }, qty: number) => {
  expect(await cart.getFirstQuantity()).toBe(qty);
});

Then('the cart total equals the unit price multiplied by {int}', async ({ cart, ctx }, qty: number) => {
  expect(await cart.getFirstTotal()).toBe(ctx.unitPrice! * qty);
});

When('the user clicks the {string} button of that product', async ({ cart }, label: string) => {
  expect(label).toBe('X');
  await cart.removeFirstProduct();
});

Then('the product is removed from the cart', async ({ cart }) => {
  await cart.expectCartEmpty();
});

When('the user adds a recommended product to the cart', async ({ products, ctx }) => {
  ctx.cartItems.push(await products.addRecommendedProductToCart());
});

Then('that product is displayed in the cart', async ({ cart, ctx }) => {
  await cart.expectProductsInCart(ctx.cartItems.map((i) => i.name));
});

When('the user searches for {string} and adds all results to the cart', async ({ products, base, ctx }, keyword: string) => {
  await products.open();
  await products.searchFor(keyword);
  const count = await products.productCards.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    ctx.cartItems.push(await products.addProductToCart(i));
    await base.clickByName('Continue Shopping');
  }
});

Then('the searched products are still displayed in the cart', async ({ cart, ctx }) => {
  await cart.expectProductsInCart(ctx.cartItems.map((i) => i.name));
});
