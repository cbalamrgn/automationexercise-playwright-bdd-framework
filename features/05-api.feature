@api
Feature: AutomationExercise REST API
  As a QA engineer
  I want to validate the public API endpoints
  So that backend behaviour is covered alongside the UI

  Background:
    Given the base URL is "https://automationexercise.com/api"

  @smoke @API1
  Scenario: Get all products list
    When the client sends a GET request to "/productsList"
    Then the response status code is 200
    And the response body contains a non-empty "products" array

  @regression @API2 @negative
  Scenario: POST to products list is not supported
    When the client sends a POST request to "/productsList"
    Then the response code in the body is 405
    And the response message is "This request method is not supported."

  @regression @API3
  Scenario: Get all brands list
    When the client sends a GET request to "/brandsList"
    Then the response status code is 200
    And the response body contains a non-empty "brands" array

  @regression @API4 @negative
  Scenario: PUT to brands list is not supported
    When the client sends a PUT request to "/brandsList"
    Then the response code in the body is 405
    And the response message is "This request method is not supported."

  @regression @API5
  Scenario Outline: Search a product
    When the client sends a POST request to "/searchProduct" with parameter search_product "<term>"
    Then the response status code is 200
    And the response body contains a "products" array related to "<term>"

    Examples:
      | term   |
      | top    |
      | tshirt |
      | jean   |

  @regression @API6 @negative
  Scenario: Search a product without the search_product parameter
    When the client sends a POST request to "/searchProduct" without parameters
    Then the response code in the body is 400
    And the response message is "Bad request, search_product parameter is missing in POST request."

  @smoke @API7
  Scenario: Verify login with valid details
    Given a user account exists through the API
    When the client sends a POST request to "/verifyLogin" with the valid email and password
    Then the response code in the body is 200
    And the response message is "User exists!"

  @regression @API8 @negative
  Scenario: Verify login without the email parameter
    When the client sends a POST request to "/verifyLogin" with only a password
    Then the response code in the body is 400
    And the response message is "Bad request, email or password parameter is missing in POST request."

  @regression @API9 @negative
  Scenario: DELETE to verify login is not supported
    When the client sends a DELETE request to "/verifyLogin"
    Then the response code in the body is 405
    And the response message is "This request method is not supported."

  @regression @API10 @negative
  Scenario: Verify login with invalid details
    When the client sends a POST request to "/verifyLogin" with an invalid email and password
    Then the response code in the body is 404
    And the response message is "User not found!"

  @smoke @API11
  Scenario: Create a user account
    When the client sends a POST request to "/createAccount" with a unique user payload
    Then the response code in the body is 201
    And the response message is "User created!"

  @regression @API12
  Scenario: Delete a user account
    Given a user account exists through the API
    When the client sends a DELETE request to "/deleteAccount" with the email and password
    Then the response code in the body is 200
    And the response message is "Account deleted!"

  @regression @API13
  Scenario: Update a user account
    Given a user account exists through the API
    When the client sends a PUT request to "/updateAccount" with changed details
    Then the response code in the body is 200
    And the response message is "User updated!"

  @regression @API14
  Scenario: Get user details by email
    Given a user account exists through the API
    When the client sends a GET request to "/getUserDetailByEmail" with the user's email
    Then the response code in the body is 200
    And the response body contains the registered name and email
