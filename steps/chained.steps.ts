import { expect } from '@playwright/test';
import { buildUser, DEFAULT_PAYMENT } from '../src/data/test-data';
import { Given, When, Then } from './fixtures';

Given('a user is created through the {string} API', async ({ api, ctx }, path: string) => {
  ctx.user = buildUser();
  const res = await api.send('POST', path, api.userPayload(ctx.user));
  expect(res.responseCode).toBe(201);
});

When('the user logs in through the UI with the API-created credentials', async ({ auth, ctx }) => {
  await auth.login(ctx.user!.email, ctx.user!.password);
});

When('the user adds a product to the cart and places the order', async ({ products, cart, base, checkout, ctx }) => {
  await products.open();
  ctx.cartItems.push(await products.addProductToCart(0));
  await base.clickByName('View Cart');
  await cart.proceedToCheckout();
  await base.clickByName('Place Order');
  await checkout.pay(DEFAULT_PAYMENT);
});

When('the user account is deleted through the {string} API', async ({ api, ctx }, path: string) => {
  const res = await api.send('DELETE', path, { email: ctx.user!.email, password: ctx.user!.password });
  expect(res.responseCode).toBe(200);
});

Then('the {string} API returns {string} for those credentials', async ({ api, ctx }, path: string, message: string) => {
  const res = await api.send('POST', path, { email: ctx.user!.email, password: ctx.user!.password });
  expect(res.message).toBe(message);
});

Given('the product names are read from the {string} API', async ({ api, ctx }, path: string) => {
  const res = await api.send('GET', path);
  ctx.apiProductNames = res.body.products.map((p: { name: string }) => p.name);
  expect(ctx.apiProductNames.length).toBeGreaterThan(0);
});

Then('every product displayed on the first page exists in the API product list', async ({ products, ctx }) => {
  const shown = await products.getProductNames();
  expect(shown.length).toBeGreaterThan(0);
  for (const name of shown) expect(ctx.apiProductNames).toContain(name);
});
