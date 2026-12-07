@password-reset
Feature: Password reset through the mail
  As a member who forgot the password
  I want the app to mail me a link to choose a new one
  So that I can log in again without anybody's help

  # The mail is read from the mailbox of the app (worldParameters.mailUrl). The member chooses the
  # password the registry has for it, so the account keeps its password and the link is used: the
  # next run is not asked to wait.

  @critical
  Scenario: A member resets the password with the link the app mails
    Given I am an anonymous user
    When I ask for a password reset link for "member"
    Then I should see the status message "If that email has an account, we've sent it a reset link."
    And an email with the subject "Reset your password" should be sent to "member"
    And the email with the subject "Reset your password" to "member" should contain "This link expires in 60 minutes."
    When I open the "Reset password" link of the email to "member"
    Then the "Email" field should hold the email of "member"
    When I fill in "Password" with the password of "member"
    And I fill in "Confirm password" with the password of "member"
    And I click the "Reset password" button
    Then I should see the status message "Your password has been reset."
    And I should see the login form
    When I open the "Reset password" link of the email to "member"
    And I fill in "Password" with the password of "member"
    And I fill in "Confirm password" with the password of "member"
    And I click the "Reset password" button
    Then the "Email" field should have the error "This password reset token is invalid."
    When I log in as "member" with the login form
    Then I should be logged in as "member"

  Scenario: An address with no account gets the same answer and no mail
    Given I am an anonymous user
    When I ask for a password reset link for "nobody@example.com"
    Then I should see the status message "If that email has an account, we've sent it a reset link."
    And the "Email address" field should have no error
    And no email should be sent to "nobody@example.com"
