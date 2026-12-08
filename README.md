# AutomationExercise Playwright BDD Framework

BDD test automation for [automationexercise.com](https://automationexercise.com) using
**Playwright + TypeScript + playwright-bdd** (Gherkin feature files run by the native Playwright runner).

## What it covers
| Layer | Coverage |
|---|---|
| UI | Signup/login/logout, products, search, categories, brands, reviews, cart, checkout (3 order flows), invoice, contact form, scrolling, subscription |
| API | 14 endpoint cases incl. 400/404/405 negative checks |
| Chained | Create user by API, log in by UI, order, clean up by API |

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
- **No hard waits:** Playwright auto-waiting and web-first assertions only.
- **Artifacts:** trace, screenshot and video are kept on failure; Allure results go to `allure-results/`.

## Known limits
- The site's API returns HTTP 200 and puts the real status in the body (`responseCode`), so the API steps check both.
- Locators and expected messages were written from the site's published structure and should be confirmed
  with a first run against the live site; adjust them in `src/pages/` and the feature files if the site has changed.
- Cross-browser runs are one uncomment away in `playwright.config.ts`.
