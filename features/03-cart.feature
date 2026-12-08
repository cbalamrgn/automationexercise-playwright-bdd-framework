@ui @cart
Feature: Shopping cart
  As a shopper
  I want to manage items in my cart
  So that I can review them before checkout

  Background:
    Given the user launches the browser
    And the user navigates to "https://automationexercise.com"
    And the home page is visible

  @smoke @regression @TC12
  Scenario: Add two products to the cart and verify totals
    When the user clicks the "Products" button
    And the user adds the first product to the cart
    And the user clicks "Continue Shopping"
    And the user adds the second product to the cart
    And the user clicks "View Cart"
    Then both products are displayed in the cart
    And the price, quantity and total of each product are correct

  @regression @TC13
  Scenario: Verify the product quantity in the cart
    When the user opens the detail page of the first product
    And the user sets the quantity to 4
    And the user clicks "Add to cart"
    And the user clicks "View Cart"
    Then the product is displayed in the cart with quantity 4
    And the cart total equals the unit price multiplied by 4

  @regression @TC17
  Scenario: Remove a product from the cart
    Given the cart contains one product
    When the user clicks the "X" button of that product
    Then the product is removed from the cart
    And the message "Cart is empty!" is visible

  @regression @TC22
  Scenario: Add a product to the cart from recommended items
    When the user scrolls to the "RECOMMENDED ITEMS" section
    And the user adds a recommended product to the cart
    And the user clicks "View Cart"
    Then that product is displayed in the cart

  @regression @TC20
  Scenario: Cart items remain after login
    Given a registered user exists
    When the user searches for "Top" and adds all results to the cart
    And the user logs in with the registered email and password
    And the user opens the cart page
    Then the searched products are still displayed in the cart

  @regression @TC10 @TC11
  Scenario Outline: Subscribe from the footer
    When the user opens the "<page>" page
    And the user scrolls down to the footer
    Then "SUBSCRIPTION" is visible
    When the user subscribes with email "bala@example.com"
    Then the message "You have been successfully subscribed!" is visible

    Examples:
      | page |
      | home |
      | cart |
