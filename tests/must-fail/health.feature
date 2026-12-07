@must-fail
Feature: The health phrase fails when it must
  The pack's own phrase, run where its assertion is false. Each scenario ends with the step that
  must fail, and says how in its "Fails with:" line (tests/check-must-fail.js checks both).

  Scenario: A page that is not the health route does not say that the app is up
    Fails with: Expected the page to say that the app is up (HTTP 200 and "Application up"), but it shows HTTP 200
    Given I am an anonymous user
    When I go to "/login"
    Then the page should say that the app is up

  Scenario: The health route says that the app is up, so its negation fails
    Fails with: Expected the page not to say that the app is up, but it does
    Given I am an anonymous user
    When I go to "/up"
    Then the page should not say that the app is up
