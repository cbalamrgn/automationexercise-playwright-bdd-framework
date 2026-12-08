import { Download } from '@playwright/test';
import { test as base, createBdd } from 'playwright-bdd';
import { ApiClient, ApiResult } from '../src/api/ApiClient';
import { UserData } from '../src/data/test-data';
import { CartItem } from '../src/pages/ProductsPage';
import { AuthPage } from '../src/pages/AuthPage';
import { BasePage } from '../src/pages/BasePage';
import { CartPage } from '../src/pages/CartPage';
import { CheckoutPage } from '../src/pages/CheckoutPage';
import { ContactPage } from '../src/pages/ContactPage';
import { ProductsPage } from '../src/pages/ProductsPage';

/** Shared state for one scenario. A fresh object is created for every test. */
export interface ScenarioContext {
  user?: UserData;
  response?: ApiResult;
  cartItems: CartItem[];
  unitPrice?: number;
  quantity?: number;
  apiProductNames: string[];
  download?: Download;
}

type Fixtures = {
  base: BasePage;
  auth: AuthPage;
  products: ProductsPage;
  cart: CartPage;
  checkout: CheckoutPage;
  contact: ContactPage;
  api: ApiClient;
  ctx: ScenarioContext;
};

export const test = base.extend<Fixtures>({
  // Block ads and dismiss the consent pop-up on every page.
  page: async ({ page }, use) => {
    await new BasePage(page).prepare();
    await use(page);
  },
  base: async ({ page }, use) => use(new BasePage(page)),
  auth: async ({ page }, use) => use(new AuthPage(page)),
  products: async ({ page }, use) => use(new ProductsPage(page)),
  cart: async ({ page }, use) => use(new CartPage(page)),
  checkout: async ({ page }, use) => use(new CheckoutPage(page)),
  contact: async ({ page }, use) => use(new ContactPage(page)),
  api: async ({ request }, use) => {
    await use(new ApiClient(request, process.env.API_URL ?? 'https://automationexercise.com/api'));
  },
  ctx: async ({ api, page }, use) => {
    const ctx: ScenarioContext = { cartItems: [], apiProductNames: [] };
    page.on('download', (d) => (ctx.download = d));
    await use(ctx);
    // Best-effort cleanup so the practice site is not filled with test accounts.
    if (ctx.user) await api.deleteAccount(ctx.user).catch(() => undefined);
  },
});

export const { Given, When, Then } = createBdd(test);
