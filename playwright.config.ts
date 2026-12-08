import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import dotenv from 'dotenv';

dotenv.config();

const IS_CI = !!process.env.CI;
const BASE_URL = process.env.BASE_URL ?? 'https://automationexercise.com';
const SLOW_MO = Number(process.env.SLOW_MO ?? 0);

// Gherkin features -> generated Playwright specs (folder .features-gen/).
const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: 'steps/**/*.ts',
});

export default defineConfig({
  testDir,
  outputDir: 'test-results',

  /* Execution */
  fullyParallel: true,
  forbidOnly: IS_CI,
  retries: 2,
  workers: Number(process.env.WORKERS ?? 2),
  maxFailures: IS_CI ? 20 : 0,
  timeout: 60_000,
  globalTimeout: IS_CI ? 30 * 60_000 : undefined,
  expect: { timeout: 10_000 },

  /* Reporting */
  reporter: IS_CI
    ? [
        ['github'],
        ['html', { open: 'never' }],
        ['junit', { outputFile: 'test-results/junit.xml' }],
        ['allure-playwright', { resultsDir: 'allure-results' }],
      ]
    : [
        ['list'],
        ['html', { open: 'never' }],
        ['allure-playwright', { resultsDir: 'allure-results' }],
      ],

  /* Settings shared by every project */
  use: {
    baseURL: BASE_URL,
    testIdAttribute: 'data-qa', // the site's own test attribute
    headless: process.env.HEADLESS !== 'false',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
    trace: IS_CI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    launchOptions: { slowMo: SLOW_MO },
  },

  /*
   * Projects. Run one with:  npx playwright test --project=firefox
   * API scenarios (tagged @api) run only in the "api" project; browser projects skip them.
   */
  projects: [
    // --- Desktop browsers ---
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, grepInvert: /@api/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, grepInvert: /@api/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, grepInvert: /@api/ },

    // --- Branded browsers (must be installed on the machine) ---
    { name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' }, grepInvert: /@api/ },
    { name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' }, grepInvert: /@api/ },

    // --- Mobile emulation (page objects may need responsive handling, e.g. the collapsed menu) ---
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, grepInvert: /@api/ },
    { name: 'mobile-safari', use: { ...devices['iPhone 14'] }, grepInvert: /@api/ },

    // --- API only (no browser is opened) ---
    { name: 'api', grep: /@api/ },
  ],
});
