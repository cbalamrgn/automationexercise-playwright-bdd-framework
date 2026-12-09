# AutomationExercise Playwright BDD Framework

BDD test automation for [automationexercise.com](https://automationexercise.com) using
**Playwright + TypeScript + playwright-bdd** (Gherkin feature files run by the native Playwright runner).

## What it covers
| Layer | Coverage |
|---|---|
| UI | Signup/login/logout, products, search, categories, brands, reviews, cart, checkout (3 order flows), invoice, contact form, scrolling, subscription |
| API | 14 endpoint cases incl. 400/404/405 negative checks |
| Chained | Create user by API, log in by UI, order, clean up by API |

## Test results

[![Playwright BDD tests](https://github.com/cbalamrgn/automationexercise-playwright-bdd-framework/actions/workflows/tests.yml/badge.svg?event=push)](https://github.com/cbalamrgn/automationexercise-playwright-bdd-framework/actions/workflows/tests.yml)

| Suite | Scenarios | Command |
|---|---|---|
| Smoke | 13 | `npm run test:smoke` |
| Regression | 45 | `npm run test:regression` |
| Full suite (UI + API) | 48 | `npm test` |

**Live Allure report (latest full-suite run):** https://cbalamrgn.github.io/automationexercise-playwright-bdd-framework/

CI (GitHub Actions, Chromium, 2 workers, 2 retries) runs the 13-scenario smoke suite on every push and the full
48-scenario suite nightly. One full run finished in **58 seconds with 48 passed, 0 failed, 0 flaky**. A sequential
run on one worker took about 7 minutes locally. When the shared demo site is busy, run time and retries go up,
because the framework retries and reloads on the site's overload pages.

### Stability notes
- The target is a shared public practice site that sometimes answers with a 503 "under heavy load" page when many
  tests hit it at once. The framework reloads and retries on that page, retries API calls on a 503, and runs
  failed tests twice more, so a flaky test is retried and reported rather than hidden.
- Every scenario creates its own unique user through the API and deletes it afterwards, so tests are independent
  and safe to run in parallel. There are no hard-coded credentials.
- The site attaches some click handlers with jQuery after the page loads, so the framework waits for a handler
  to exist before clicking those buttons (add to cart, subscribe, contact form).

## Structure
```
features/        Gherkin scenarios (tags: @smoke @regression @ui @api @e2e, @TC01..@TC26, @API1..@API14)
steps/           Step definitions + fixtures.ts (page objects, API client, per-scenario context)
src/pages/       Page Object Model classes
src/api/         API client
src/data/        Test data builders (unique users per test)
test-data/       Files used for uploads
.github/         CI workflow (push, PR, nightly)
```

## Setup
```bash
npm install
npx playwright install chromium
cp .env.example .env     # optional
```

## Run
```bash
npm test                 # generate + run everything
npm run test:smoke       # @smoke only
npm run test:regression  # @regression only
npm run test:api         # API scenarios only
npm run test:headed      # watch the browser
npm run report           # Playwright HTML report
npm run allure:generate && npm run allure:open
```
`bddgen` turns each `.feature` file into a Playwright spec under `.features-gen/` (git-ignored); you can also
run `npx bddgen` on its own to check that every step has a definition.

## Naming conventions
| Element | Convention | Example |
|---|---|---|
| Folders, feature files, data files | kebab-case | `01-authentication.feature`, `test-data.ts` |
| Page Object files and classes | PascalCase + `Page` | `CheckoutPage.ts` |
| Step files | kebab-case + `.steps.ts` | `checkout.steps.ts` |
| Locators | camelCase + element type, `readonly`, defined in the constructor | `signupButton`, `emailInput` |
| Methods | camelCase starting with a verb | `getProductNames()`, `addProductToCart()` |
| Constants and environment variables | UPPER_SNAKE_CASE | `DEFAULT_PAYMENT`, `BASE_URL` |
| Scenario titles | Behavior sentences, not labels | `Login with invalid credentials` |
| Tags | lowercase `@` tags | `@smoke`, `@regression`, `@api` |

Step definitions never contain raw selectors; they call Page Object methods only.

## Browsers and projects
Defined in `playwright.config.ts`. Install browsers once with `npx playwright install` (all) or `npx playwright install chromium`.

| Project | Runs | Command |
|---|---|---|
| `chromium` (default) | Desktop Chrome engine | `npm test` |
| `firefox` | Desktop Firefox | `npm run test:firefox` |
| `webkit` | Desktop Safari engine | `npm run test:webkit` |
| `chrome` / `edge` | Installed Chrome / Edge | `npx playwright test --project=edge` |
| `mobile-chrome`, `mobile-safari` | Pixel 7, iPhone 14 emulation | `npm run test:mobile` |
| `api` | `@api` scenarios only, no browser | `npm run test:api` |

`npm test` and `npm run test:smoke` run Chromium plus the API project. `npm run test:all-browsers` adds Firefox and WebKit.
Mobile projects may need responsive handling in the Page Objects (for example the collapsed header menu).

Environment switches (see `.env.example`): `BASE_URL`, `API_URL`, `HEADLESS=false`, `SLOW_MO=300`.
In CI (`CI=true`) the config adds retries, GitHub and JUnit reporters, and traces on first retry.

## Design notes
- **Stability:** ad and consent pop-ups are blocked or dismissed in the `page` fixture (`BasePage.prepare`).
- **Isolation:** every scenario builds a unique user, and the `ctx` fixture deletes it through the API afterwards.
- **Waiting:** Playwright auto-waiting and web-first assertions throughout. The few fixed delays (1 to 3 seconds)
  are back-offs used when retrying against the site's overload responses.
- **Artifacts:** trace, screenshot and video are kept on failure; Allure results go to `allure-results/`.

## Known limits
- The site's API returns HTTP 200 and puts the real status in the body (`responseCode`), so the API steps check both.
- Locators and expected messages target the live site as it is today. If the site changes, adjust them in
  `src/pages/` and the feature files.
- Cross-browser projects (Firefox, WebKit, mobile emulation) are defined in `playwright.config.ts` and can be run
  with `npm run test:firefox` and `npm run test:webkit`; CI runs Chromium plus the API project.