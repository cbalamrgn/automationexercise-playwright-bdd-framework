@ui @products
Feature: Browse, search and filter products
  As a shopper
  I want to find products quickly
  So that I can decide what to buy

  Background:
    Given the user launches the browser
    And the user navigates to "https://automationexercise.com"
    And the home page is visible

  @smoke @regression @TC08
  Scenario: View all products and a product detail page
    When the user clicks the "Products" button
    Then the user is navigated to the "ALL PRODUCTS" page
    And the products list is visible
    When the user clicks "View Product" on the first product
    Then the product detail page is visible
    And the following details are visible
      | detail       |
      | name         |
      | category     |
      | price        |
      | availability |
      | condition    |
      | brand        |

  @smoke @regression @TC09
  Scenario Outline: Search for a product
    When the user clicks the "Products" button
    And the user searches for "<keyword>"
    Then "SEARCHED PRODUCTS" is visible
    And all displayed products are related to "<keyword>"

    Examples:
      | keyword |
      | Top     |
      | Jeans   |
      | Dress   |

  @regression @TC09b @negative
  Scenario: Search for a product that does not exist
    When the user clicks the "Products" button
    And the user searches for "zzzzxyz123"
    Then "SEARCHED PRODUCTS" is visible
    And no products are displayed

  @regression @TC18
  Scenario Outline: View products by category
    Given the category sidebar is visible
    When the user opens category "<category>" and sub-category "<subcategory>"
    Then the page title shows "<category> - <subcategory> PRODUCTS"
    And only products of that category are displayed

    Examples:
      | category | subcategory |
      | Women    | Dress       |
      | Men      | Tshirts     |

  @regression @TC19
  Scenario: View products by brand
    When the user clicks the "Products" button
    And the user selects brand "Polo" in the brands sidebar
    Then the page title shows "BRAND - POLO PRODUCTS"
    And only products of the brand "Polo" are displayed

  @regression @TC21
  Scenario: Add a review on a product
    When the user clicks the "Products" button
    And the user clicks "View Product" on the first product
    And the user submits a review with name "Bala", email "bala@example.com" and text "Good quality"
    Then the message "Thank you for your review." is visible
