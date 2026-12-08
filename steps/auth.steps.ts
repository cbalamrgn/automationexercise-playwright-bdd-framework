import { expect } from '@playwright/test';
import { DataTable } from 'playwright-bdd';
import { buildUser } from '../src/data/test-data';
import { Given, When, Then } from './fixtures';

Given('a registered user exists', async ({ api, ctx }) => {
  ctx.user = buildUser();
  const res = await api.createAccount(ctx.user);
  expect(res.responseCode, 'user creation through API').toBe(201);
});

Given('a registered user is logged in', async ({ api, auth, ctx }) => {
  ctx.user = buildUser();
  await api.createAccount(ctx.user);
  await auth.login(ctx.user.email, ctx.user.password);
  await auth.expectLoggedInAs(ctx.user.name);
});

When('the user enters a unique name and email address', async ({ auth, ctx }) => {
  ctx.user = buildUser();
  await auth.fillSignupDetails(ctx.user.name, ctx.user.email);
});

When('the user enters the name and the existing email address', async ({ auth, ctx }) => {
  await auth.fillSignupDetails(ctx.user!.name, ctx.user!.email);
});

When('the user fills the account details', async ({ auth, ctx }, table: DataTable) => {
  const row = table.hashes()[0];
  Object.assign(ctx.user!, {
    title: row.title as 'Mr' | 'Mrs',
    password: row.password,
    day: row.day,
    month: row.month,
    year: row.year,
  });
  await auth.fillAccountInfo(ctx.user!, row.newsletter === 'yes', row.offers === 'yes');
});

When('the user fills the address details', async ({ auth, ctx }, table: DataTable) => {
  const row = table.hashes()[0];
  Object.assign(ctx.user!, {
    firstName: row.first_name,
    lastName: row.last_name,
    company: row.company,
    address: row.address,
    country: row.country,
    state: row.state,
    city: row.city,
    zipcode: row.zipcode,
    mobile: row.mobile,
  });
  await auth.fillAddress(ctx.user!);
});

When('the user registers a new account', async ({ auth, ctx }) => {
  ctx.user = buildUser();
  await auth.registerNewUser(ctx.user);
});

When('the user logs in with the registered email and password', async ({ auth, ctx }) => {
  await auth.login(ctx.user!.email, ctx.user!.password);
});

When('the user logs in with email {string} and password {string}', async ({ auth }, email: string, password: string) => {
  await auth.login(email, password);
});

Then('{string} followed by the username is visible', async ({ auth, ctx }, prefix: string) => {
  expect(prefix).toBe('Logged in as');
  await auth.expectLoggedInAs(ctx.user!.name);
});

Then('the user is navigated to the login page', async ({ auth }) => {
  await auth.expectOnLoginPage();
});

When('the user deletes the account', async ({ base }) => {
  await base.clickByName('Delete Account');
});
