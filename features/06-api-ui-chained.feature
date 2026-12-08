@e2e @chained @regression
Feature: API and UI chained flow
  As a QA engineer
  I want to prepare data through the API and verify it in the UI
  So that tests are faster and more reliable

  @smoke @CH01
  Scenario: Create a user by API, log in by UI, order, then clean up by API
    Given a user is created through the "/createAccount" API
    When the user navigates to "https://automationexercise.com"
    And the user logs in through the UI with the API-created credentials
    Then "Logged in as" followed by the username is visible
    When the user adds a product to the cart and places the order
    Then the order is confirmed
    When the user account is deleted through the "/deleteAccount" API
    Then the "/verifyLogin" API returns "User not found!" for those credentials

  @regression @CH02
  Scenario: Products shown in the UI match the products API
    Given the product names are read from the "/productsList" API
    When the user clicks the "Products" button
    Then every product displayed on the first page exists in the API product list
