# Features

Reference features for the app that `.github/scripts/build-app.sh` builds: a new app made with the
installer (`laravel new app --rust`), the test app of this pack on top of it (`test-app/`), and the two
accounts of `cucumber.js` (`member`, verified; `unverified`). Copy a feature into your project and
replace the addresses, names and texts with those of your app.

| Feature | Covers |
| --- | --- |
| `welcome` | The installer's home page and its link to the documentation, the version route (JSON), an API address the app does not have. |
| `session` | Logging in with the form, a refused password, a page that needs a session, the session through a reload, logging out, "Remember me", the password field that shows its value; the limit on login attempts (429, `@wip` until `@webship-js/laravel-steps` 2.0.3). |
| `registration` | Registration refused: an address that is taken, a confirmation that differs, a password the rules refuse, an empty name. No sign-up is completed. |
| `password-reset` | The request, the mail, the link, the new password, the login; a link used twice; an address with no account (the same answer, no mail). |
| `email-verification` | The notice an unverified account is kept on, a new link by mail, a tampered link (403), the profile of an unverified account. |
| `password-confirmation` | The password asked for in front of the security settings, a wrong one refused, the right one. |
| `settings` | The profile (its details, a new name and the old one back, an address that is taken), the account deletion dialog refused, the password form (refusals and a save), the appearance. |
| `navigation` | The sidebar, the user menu, the settings navigation and the current page. |
| `error-pages` | The 404, 419, 405 and 500 pages, with no debug information. |
| `health` | The health route. |
| `accessibility` | An accessibility audit of the auth pages, the dashboard and the profile. |
| `debug-page` | `@debug-page`, a lane of its own with `APP_DEBUG=true`: the debug page check on a real debug page (`@wip` until `@webship-js/laravel-steps` 2.0.3). |

Scenarios that change something change it back: the name of the account, the appearance, the password
(a password form is given the password the account has). Every password reset link a scenario asks for
is used. No scenario creates or deletes a user, completes a registration, or opens a real verification
link.
