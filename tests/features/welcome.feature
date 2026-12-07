@welcome
Feature: The installer's home page and version route
  As a visitor of a new app
  I want its home page and its version route to answer
  So that I know the app the installer made is served

  @critical
  Scenario: The home page answers with its link to the documentation
    Given I am an anonymous user
    When I am on the homepage
    Then the response status code should be 200
    And the "Documentation" link should be visible
    And the page should not show debug information

  Scenario: The version route answers with the version of the framework as JSON
    Given the API base URL is "/"
    When I send a GET request to "/api/version"
    Then the API response code should be 200
    And the response should be valid JSON

  Scenario: An address under the API the app does not have answers 404
    Given I am an anonymous user
    When I go to "/api/no-such-route"
    Then the response status code should be 404
