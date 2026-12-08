import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';

Given('the user launches the browser', async () => {
  // Playwright launches and closes the browser for every scenario.
});

Given('the user navigates to {string}', async ({ base }, url: string) => {
  await base.goto(url);
});

Given('the home page is visible', async ({ base }) => {
  await base.expectHomeVisible();
});

When('the user clicks the {string} button', async ({ base }, name: string) => {
  await base.clickByName(name);
});

When('the user clicks {string}', async ({ base }, name: string) => {
  await base.clickByName(name);
});

Then('{string} is visible', async ({ base }, text: string) => {
  await base.expectTextVisible(text);
});

Then('the message {string} is visible', async ({ base, checkout }, text: string) => {
  if (/order has been placed successfully/i.test(text)) {
    await checkout.expectOrderPlacedMessage(text);
    return;
  }
  await base.expectTextVisible(text);
});

Then('the error message {string} is visible', async ({ base }, text: string) => {
  await base.expectTextVisible(text);
});

Then('the heading {string} is visible', async ({ base }, text: string) => {
  await base.expectTextVisible(text);
});

When('the user scrolls down to the footer', async ({ base }) => {
  await base.scrollToFooter();
});

When('the user scrolls to the {string} section', async ({ base }, name: string) => {
  await base.scrollToText(name);
});

When('the user clicks the scroll-up arrow', async ({ base }) => {
  await base.clickScrollUpArrow();
});

Then('the page scrolls to the top', async ({ base }) => {
  await expect.poll(() => base.getScrollPosition()).toBeLessThan(5);
});

When('the user subscribes with email {string}', async ({ base }, email: string) => {
  await base.subscribe(email);
});

When('the user opens the {string} page', async ({ base, cart }, name: string) => {
  if (name === 'cart') await cart.open();
  else await base.openHomePage();
});

When('the user opens the cart page', async ({ cart }) => {
  await cart.open();
});
