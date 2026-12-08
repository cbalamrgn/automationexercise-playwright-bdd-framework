@ui @authentication
Feature: User authentication on automationexercise.com
  As a shopper
  I want to register, log in and log out
  So that I can place orders with my own account

  Background:
    Given the user launches the browser
    And the user navigates to "https://automationexercise.com"
    And the home page is visible

  @smoke @regression @TC01
  Scenario: Register a new user and delete the account
    When the user clicks the "Signup / Login" button
    Then "New User Signup!" is visible
    When the user enters a unique name and email address
    And the user clicks the "Signup" button
    Then "ENTER ACCOUNT INFORMATION" is visible
    When the user fills the account details
      | title | password  | day | month | year | newsletter | offers |
      | Mr    | Test@1234 | 10  | May   | 1990 | yes        | yes    |
    And the user fills the address details
      | first_name | last_name | company | address       | country | state      | city    | zipcode | mobile     |
      | Bala       | Murugan   | QA Labs | 12 Main Road  | India   | Tamil Nadu | Madurai | 625001  | 9876543210 |
    And the user clicks the "Create Account" button
    Then "ACCOUNT CREATED!" is visible
    When the user clicks the "Continue" button
    Then "Logged in as" followed by the username is visible
    When the user clicks the "Delete Account" button
    Then "ACCOUNT DELETED!" is visible
    When the user clicks the "Continue" button
    Then the home page is visible

  @smoke @regression @TC02
  Scenario: Login with correct email and password
    Given a registered user exists
    When the user clicks the "Signup / Login" button
    Then "Login to your account" is visible
    When the user logs in with the registered email and password
    Then "Logged in as" followed by the username is visible

  @regression @TC03 @negative
  Scenario Outline: Login with invalid credentials
    When the user clicks the "Signup / Login" button
    And the user logs in with email "<email>" and password "<password>"
    Then the error message "Your email or password is incorrect!" is visible

    Examples:
      | email                  | password   |
      | wrong.user@example.com | Wrong@123  |
      | invalid.user@example.com | Test@1234  |
      | wrong.user@example.com | Test@1234  |

  @smoke @regression @TC04
  Scenario: Logout a logged-in user
    Given a registered user is logged in
    When the user clicks the "Logout" button
    Then the user is navigated to the login page
    And "Login to your account" is visible

  @regression @TC05 @negative
  Scenario: Register with an existing email address
    Given a registered user exists
    When the user clicks the "Signup / Login" button
    And the user enters the name and the existing email address
    And the user clicks the "Signup" button
    Then the error message "Email Address already exist!" is visible
