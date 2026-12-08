import { expect } from '@playwright/test';
import { DataTable } from 'playwright-bdd';
import { DEFAULT_PAYMENT } from '../src/data/test-data';
import { Given, When, Then } from './fixtures';

When('the user opens the checkout page', async ({ cart, base }) => {
  await cart.open();
  await cart.proceedToCheckout();
});

Then('the delivery and billing addresses match the registered address', async ({ checkout, ctx }) => {
  await checkout.expectAddress('delivery', ctx.user!);
  await checkout.expectAddress('billing', ctx.user!);
});

Then('the delivery address equals the address given at registration', async ({ checkout, ctx }) => {
  await checkout.expectAddress('delivery', ctx.user!);
});

Then('the billing address equals the address given at registration', async ({ checkout, ctx }) => {
  await checkout.expectAddress('billing', ctx.user!);
});

Then('the order review shows the added products', async ({ checkout, ctx }) => {
  await checkout.expectReviewContainsProducts(ctx.cartItems.map((i) => i.name));
});

When('the user enters the order comment {string}', async ({ checkout }, text: string) => {
  await checkout.enterComment(text);
});

When('the user enters the payment details', async ({ checkout }, table: DataTable) => {
  const r = table.hashes()[0];
  await checkout.fillPayment({
    nameOnCard: r.name_on_card,
    cardNumber: r.card_number,
    cvc: r.cvc,
    expiryMonth: r.expiry_month,
    expiryYear: r.expiry_year,
  });
});

When('the user places the order with valid payment details', async ({ base, checkout }) => {
  await base.clickByName('Place Order');
  await checkout.pay(DEFAULT_PAYMENT);
});

Then('the order is confirmed', async ({ checkout }) => {
  await checkout.expectOrderConfirmed();
});

Given('the user has placed an order', async ({ products, base, cart, checkout, ctx }) => {
  await products.open();
  ctx.cartItems.push(await products.addProductToCart(0));
  await base.clickByName('View Cart');
  await cart.proceedToCheckout();
  await base.clickByName('Place Order');
  await checkout.pay(DEFAULT_PAYMENT);
  await checkout.expectOrderConfirmed();
  void cart;
});

Then('the invoice file is downloaded', async ({ ctx }) => {
  await expect.poll(() => ctx.download?.suggestedFilename(), { message: 'invoice download' }).toMatch(/invoice/i);
});

When('the user fills the contact form', async ({ contact }, table: DataTable) => {
  await contact.fillForm(table.hashes()[0] as { name: string; email: string; subject: string; message: string });
});

When('the user uploads the file {string}', async ({ contact }, file: string) => {
  await contact.uploadFile(`test-data/${file}`);
});

When('the user clicks {string} and accepts the alert', async ({ contact }, label: string) => {
  expect(label).toBe('Submit');
  await contact.submitAcceptingAlert();
});
