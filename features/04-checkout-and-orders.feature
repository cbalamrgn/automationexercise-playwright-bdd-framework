@ui @checkout @e2e
Feature: Checkout and order placement
  As a shopper
  I want to pay for my cart and receive an order confirmation
  So that my purchase is completed

  Background:
    Given the user launches the browser
    And the user navigates to "https://automationexercise.com"
    And the home page is visible

  @smoke @regression @TC16
  Scenario: Place an order after logging in
    Given a registered user exists
    When the user logs in with the registered email and password
    And the user adds products to the cart
    And the user opens the cart page
    And the user clicks "Proceed To Checkout"
    Then the delivery and billing addresses match the registered address
    And the order review shows the added products
    When the user enters the order comment "Please deliver in the morning"
    And the user clicks "Place Order"
    And the user enters the payment details
      | name_on_card | card_number      | cvc | expiry_month | expiry_year |
      | Bala Murugan | 4111111111111111 | 123 | 12           | 2030        |
    And the user clicks "Pay and Confirm Order"
    Then the message "Your order has been placed successfully!" is visible

  @regression @TC14
  Scenario: Place an order and register during checkout
    When the user adds products to the cart
    And the user opens the cart page
    And the user clicks "Proceed To Checkout"
    And the user clicks "Register / Login"
    And the user registers a new account
    Then "Logged in as" followed by the username is visible
    When the user opens the cart page
    And the user clicks "Proceed To Checkout"
    And the user places the order with valid payment details
    Then the order is confirmed
    When the user deletes the account
    Then "ACCOUNT DELETED!" is visible

  @regression @TC15
  Scenario: Place an order after registering before checkout
    When the user registers a new account
    And the user adds products to the cart
    And the user opens the cart page
    And the user clicks "Proceed To Checkout"
    And the user places the order with valid payment details
    Then the order is confirmed
    When the user deletes the account
    Then "ACCOUNT DELETED!" is visible

  @regression @TC23
  Scenario: Verify the address details on the checkout page
    Given a registered user is logged in
    And the cart contains one product
    When the user opens the checkout page
    Then the delivery address equals the address given at registration
    And the billing address equals the address given at registration

  @regression @TC24
  Scenario: Download the invoice after purchase
    Given a registered user is logged in
    And the user has placed an order
    When the user clicks "Download Invoice"
    Then the invoice file is downloaded
    When the user clicks "Continue"
    Then the home page is visible

  @regression @TC06 @TC07
  Scenario: Submit the Contact Us form with a file upload
    When the user clicks the "Contact us" button
    Then "GET IN TOUCH" is visible
    When the user fills the contact form
      | name | email            | subject      | message                |
      | Bala | bala@example.com | Test enquiry | Checking the contact form |
    And the user uploads the file "sample.txt"
    And the user clicks "Submit" and accepts the alert
    Then the message "Success! Your details have been submitted successfully." is visible
    When the user clicks the "Home" button
    Then the home page is visible

  @regression @TC25 @TC26
  Scenario: Scroll up and scroll down on the home page
    When the user scrolls down to the footer
    Then "SUBSCRIPTION" is visible
    When the user clicks the scroll-up arrow
    Then the page scrolls to the top
    And the heading "Full-Fledged practice website for Automation Engineers" is visible
