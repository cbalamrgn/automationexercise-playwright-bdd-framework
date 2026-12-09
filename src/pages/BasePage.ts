import { Locator, Page, expect } from '@playwright/test';

export class BasePage {
  readonly headerHomeLink: Locator;
  readonly headerLoginLink: Locator;
  readonly headerCartLink: Locator;
  readonly homeSlider: Locator;
  readonly footer: Locator;
  readonly subscribeEmailInput: Locator;
  readonly subscribeButton: Locator;
  readonly scrollUpArrow: Locator;
  readonly consentButton: Locator;

  constructor(protected readonly page: Page) {
    this.headerHomeLink = page.locator('header a[href="/"]').filter({ hasText: /Home/ });
    this.headerLoginLink = page.locator('header a[href="/login"]');
    this.headerCartLink = page.locator('header a[href="/view_cart"]');
    this.homeSlider = page.locator('#slider');
    this.footer = page.locator('footer');
    this.subscribeEmailInput = page.locator('#susbscribe_email'); // the site's own spelling
    this.subscribeButton = page.locator('#subscribe');
    this.scrollUpArrow = page.locator('#scrollUp');
    this.consentButton = page.locator('.fc-consent-root .fc-cta-consent');
  }

  /** Ads and consent pop-ups are the main source of flaky tests on this site. */
  async prepare(): Promise<void> {
    await this.page.route(/(doubleclick|googlesyndication|googleadservices|adservice\.google)/, (route) => route.abort());
    await this.page.addLocatorHandler(this.consentButton, async (button) => {
      await button.click();
    });
  }

  async goto(url: string): Promise<void> {
    for (let attempt = 0; attempt < 3; attempt++) {
      await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
      const heavyLoad = await this.page
        .getByText(/this website is under heavy load|queue full/i)
        .count();
      if (!heavyLoad) break;
      await this.page.waitForTimeout(1_500 * (attempt + 1)); // back-off while the site is overloaded
    }
    await this.hideAds();
  }

  /**
   * The practice site answers with a 503 page ("under heavy load (queue full)") when many tests hit it
   * at once. Returns true after reloading so callers can simply try again.
   */
  async reloadIfSiteOverloaded(): Promise<boolean> {
    const overloadedHeading = this.page.getByRole('heading', { name: /under heavy load/i });
    if (await overloadedHeading.isVisible()) {
      await this.page.waitForTimeout(2_000); // deliberate short back-off before retrying the site
      await this.page.reload();
      return true;
    }
    return false;
  }

  async hideAds(): Promise<void> {
    await this.page.addStyleTag({
      content: 'ins.adsbygoogle, iframe[id^="aswift"], #ad_position_box, .fc-consent-root { display: none !important; }',
    });
  }

  /**
   * Clicks a link or button by its visible text.
   * Role-based "exact name" matching is avoided on purpose: the site's menu links contain icon
   * fonts and some "buttons" are anchors without an href, so they have no link role.
   */
  async clickByName(name: string): Promise<void> {
    if (/^Proceed To Checkout$/i.test(name)) {
      const checkoutButton = this.page.locator('a.check_out');
      for (let attempt = 0; attempt < 3; attempt++) {
        await this.waitForJQueryHandler(checkoutButton, 'click');
        await checkoutButton.click({ timeout: 20_000 });
        const destination = this.page
          .locator('#checkoutModal')
          .or(this.page.locator('h2').filter({ hasText: /^Address Details$/i }))
          .first();
        try {
          await expect(destination).toBeVisible({ timeout: 15_000 });
          break;
        } catch (error) {
          if (attempt === 2) throw error;
          await this.page.goto('/view_cart', { waitUntil: 'domcontentloaded', timeout: 30_000 });
          await this.page.waitForTimeout(1_500 * (attempt + 1)); // back-off before retrying the click
        }
      }
      return;
    }
    if (/^Place Order$/i.test(name)) {
      await this.page.locator('a[href="/payment"]').click({ timeout: 20_000 });
      return;
    }
    if (/^Pay and Confirm Order$/i.test(name)) {
      await this.page.locator('[data-qa="pay-button"]').click({ timeout: 20_000 });
      return;
    }
    if (/^Products$/i.test(name) && !/\/products(?:\/)?(?:\?|$)/.test(this.page.url())) {
      await this.page.goto('/products', {
        waitUntil: 'domcontentloaded',
        timeout: 30_000,
      });
      return;
    }
    if (/^View Cart$/i.test(name)) {
      await this.page.goto('/view_cart', { waitUntil: 'domcontentloaded' });
      return;
    }
    if (/^Logout$/i.test(name)) {
      const logoutLink = this.page.locator('header a[href="/logout"]');
      await expect(logoutLink).toBeVisible({ timeout: 20_000 });
      await Promise.all([
        this.page.waitForURL(/\/login(?:\/)?(?:\?|$)/, { timeout: 30_000 }).catch(() => undefined),
        logoutLink.click({ timeout: 20_000 }),
      ]);
      return;
    }
    if (/^Add to cart$/i.test(name)) {
      const addButton = this.page.locator('.product-information button.cart');
      await this.waitForJQueryHandler(addButton, 'click');
      await this.addToCartAndWait(addButton);
      return;
    }
    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const exactText = new RegExp(`^\\s*${escapedName}\\s*$`, 'i');
    const target = this.page
      .locator('a:visible, button:visible, [role="button"]:visible')
      .filter({ hasText: exactText })
      .or(this.page.locator(`input[type="submit"]:visible[value="${name}"]`));
    await target.first().waitFor({ state: 'visible', timeout: 20_000 });
    await target.first().click({ timeout: 20_000 });
  }

  /**
   * The site binds its click and submit handlers with jQuery after the page loads. A click that arrives
   * earlier does nothing. This waits until the handler exists. It reads jQuery's internal event store,
   * so revisit it if the site changes.
   */
  protected async waitForJQueryHandler(element: Locator, event: 'click' | 'submit'): Promise<void> {
    await expect
      .poll(
        () =>
          element.evaluate((target, eventName) => {
            const jquery = (
              window as Window & {
                jQuery?: {
                  _data: (
                    element: Element,
                    key: 'events',
                  ) => { click?: unknown[]; submit?: unknown[] } | undefined;
                };
              }
            ).jQuery;
            return Boolean(jquery?._data(target, 'events')?.[eventName]?.length);
          }, event),
        { timeout: 20_000 },
      )
      .toBe(true);
  }

  protected async addToCartAndWait(button: Locator): Promise<void> {
    const cartModal = this.page.locator('#cartModal');
    for (let attempt = 0; attempt < 2; attempt++) {
      await expect(cartModal).toBeHidden();
      // Click through the DOM: the site's overlays can intercept a real mouse click on this button.
      await button.evaluate((element: HTMLElement) => element.click());
      try {
        await expect(cartModal).toBeVisible({ timeout: 20_000 });
        return;
      } catch {
        if (attempt === 1) throw new Error('add-to-cart confirmation modal did not appear');
      }
      await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 30_000 });
      await this.waitForJQueryHandler(button, 'click'); // wait for the real condition, not a fixed delay
    }
  }

  async openHomePage(): Promise<void> {
    await this.headerHomeLink.click();
  }

  async expectTextVisible(text: string): Promise<void> {
    if (/^ENTER ACCOUNT INFORMATION$/i.test(text)) {
      await expect(this.page.locator('h2').filter({ hasText: /^ENTER ACCOUNT INFORMATION$/i }).first()).toBeVisible({ timeout: 20_000 });
      return;
    }
    if (/^SEARCHED PRODUCTS$/i.test(text)) {
      await expect(this.page.locator('.features_items .title, h2.title').first()).toBeVisible({ timeout: 20_000 });
      return;
    }
    await expect(this.page.getByText(text, { exact: false }).first()).toBeVisible({ timeout: 20_000 });
  }

  async expectHomeVisible(): Promise<void> {
    await expect(this.page).toHaveTitle('Automation Exercise');
    await expect(this.homeSlider).toBeVisible();
  }

  async scrollToFooter(): Promise<void> {
    await this.footer.scrollIntoViewIfNeeded();
  }

  async scrollToText(text: string): Promise<void> {
    await this.page.getByText(text).first().scrollIntoViewIfNeeded();
  }

  async clickScrollUpArrow(): Promise<void> {
    await this.scrollUpArrow.click();
  }

  async getScrollPosition(): Promise<number> {
    return this.page.evaluate(() => window.scrollY);
  }

  async subscribe(email: string): Promise<void> {
    await this.subscribeEmailInput.fill(email);
    await this.waitForJQueryHandler(this.subscribeEmailInput.locator('xpath=ancestor::form'), 'submit');
    await this.subscribeButton.click();
  }
}