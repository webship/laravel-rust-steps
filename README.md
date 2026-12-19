<p align="center"><img src="https://raw.githubusercontent.com/webship/laravel-rust-steps/2.0.x/assets/logo.svg" alt="Laravel logo" width="96"></p>

# laravel-rust-steps

<!-- links:start -->
**Links:** [npm](https://www.npmjs.com/package/@webship-js/laravel-rust-steps) · [GitHub](https://github.com/webship/laravel-rust-steps) · [Issues](https://github.com/webship/laravel-rust-steps/issues) · [Releases](https://github.com/webship/laravel-rust-steps/releases) · [Webship-js](https://webship.co/docs/webship-js/2.0.x)
<!-- links:end -->

Cucumber step definitions and features for testing apps of Laravel's Rust edition with
[webship-js](https://webship.co/docs/webship-js/2.0.x), a BDD browser automation harness built on
Playwright and Cucumber-js.

**Both the Rust edition and this pack follow a beta.** Laravel for Rust is 0.x: releases before 1.0 may
change its APIs and pages. This pack is proven on the versions pinned in
[`.github/scripts/`](.github/scripts/) (CLI 0.5.5, framework 0.4.0, Rust 1.100.1, Node.js 24) and moves
with the betas.

`@webship-js/laravel-rust-steps` covers two things:

- **What the installer makes.** `laravel new <name> --rust` makes an app with a welcome page, a health
  route, a version route and the framework's error pages, and nothing else: no login, no
  registration, no dashboard. The pack tests those pages: the welcome page, the 404, 403, 405 and 500
  pages, the health route, and the check that a live app shows no
  debug page (and that the debug page shows in debug mode).
- **A test app of accounts pages.** The Rust edition has no starter kit yet: its documentation leaves the
  login, registration and the other accounts pages to the app. This pack ships them in
  [`test-app/`](test-app/), an overlay put on a fresh app of the installer, written from the
  framework's own authentication, password reset and email verification guides, and shaped like the
  official starter kits of the PHP edition (the same routes, page titles, labels, buttons and
  messages). On it the suite tests the session (logging in and out, the limit on login attempts,
  "Remember me"), registration (through its refusals), the password reset through the mail, email
  verification, the password confirmation in front of a sensitive page, the dashboard and its
  navigation, the user menu and the settings (profile, password, appearance, the account deletion
  dialog). When Laravel publishes official starter kits for the Rust edition, the pack will follow them.

The pack brings [`@webship-js/laravel-steps`](https://github.com/webship/laravel-steps) along and shares
its phrases: the same scenario runs on an app of either edition. It adds one phrase of its own, for the
health route, which says "Application up" in its page on one edition and only in its title on the
other. No step phrase names the framework, its language or a library: a scenario reads `Given I am a
logged in user with the "member" user` and `Then I should see the 404 error page`.

CI makes a new app with the installer on the runner, puts the test app on it, all of it in containers,
and runs the whole suite against it twice, then the assertions that must fail and the debug page lane, on every push and pull request; see
[`.github/workflows/test.yml`](.github/workflows/test.yml).

## From nothing to a green run

What the machine needs: Docker (or Podman as `docker`), git, and Node.js 24 or later with npm. Rust,
the installer's CLI, the app's own Node.js, PostgreSQL and the mail catcher run in containers.

**1. The app.** The pack's own build script (the one CI runs) makes a new app with the installer
(`laravel new app --rust`) in a toolchain container, pins the framework, puts the test app on it, builds
it, migrates and seeds its PostgreSQL database, and serves it as a live app runs (`APP_ENV=production`,
`APP_DEBUG=false`). Mail goes to a Mailpit container. The first build takes a while: the toolchain image
and the first compile of the framework's crates (two jobs at a time, in a container capped at 2.5 GB).

```bash
git clone https://github.com/webship/laravel-rust-steps.git
SITE_DIR="$PWD/laravel-rust-app" laravel-rust-steps/.github/scripts/build-app.sh
```

The app answers at `http://127.0.0.1:8000` and its mailbox at `http://127.0.0.1:8125`. `APP_PORT` and
`MAIL_PORT` choose other ports; `laravel-rust-steps/.github/scripts/app.sh remove` removes the containers.

In the [Webship Workspace](https://github.com/webship/workspace), its Rust edition plugin builds the app
instead, with the same installer and this pack's test app on it, in a sites folder of the workspace
(`dev/` here, which the plugin's needs add to a new workspace; `test/`, `sandboxes/` and `demos/` work
the same once added). It runs on DDEV, the workspace's default container runtime:

```bash
bash core/scripts/plugins.sh --require @webship.co/workspace-laravel-rust --with-needs
bash core/scripts/plugins.sh --activate laravel-rust --with-needs
bash core/scripts/plugins.sh --install laravel-rust
bash dev/cmd-laravel-rust-project.sh myrustapp --install --add-users --production
```

That app answers at `https://myrustapp.ddev.site` and its mailbox at `https://myrustapp.ddev.site:8026`.
`--production` runs it as the script's app runs (the error pages, never the debug page). Its accounts
are the plugin's: `member` (address verified) and `unverified`, each named as its handle, with the
workspace's shared password `dD.123123ddd` (step 3 names them). It has the test app's failing page for
the 500 page and the debug page lane. `bash dev/cmd-tools-laravel-rust-cli.sh myrustapp --debug` and `--production` switch its mode.

**2. A test project.**

```bash
mkdir laravel-rust-tests && cd laravel-rust-tests
npm init -y
npm install --save-dev webship-js @webship-js/laravel-rust-steps
npx init-webship-js
```

`npx init-webship-js` writes `cucumber.js`, `playwright.config.ts`, the `tests/` folders with a first
feature and the `npm test` scripts, and installs Chromium. npm usually runs it already when it installs
webship-js; a second run changes nothing.

**3. `cucumber.js`.** Replace the file with the wiring of the pack: the step files of webship-js and of
the pack (which loads the shared steps itself), the tags that keep the lanes out of a normal run, the
address of the app and of its mailbox, and the accounts (the JSON of [Test users](#test-users)).

```javascript
module.exports = {
  default: {
    requireModule: ['tsx/cjs'],
    require: [
      'node_modules/webship-js/tests/step-definitions/**/*.js',
      'node_modules/@webship-js/laravel-rust-steps/tests/step-definitions/*.js',
      'tests/step-definitions/**/*.js',
    ],
    paths: ['tests/features/**/*.feature'],
    // Work in progress, the assertions that must fail, and the two lanes that need the app in another
    // state (@maintenance: the app is down; @debug-page: APP_DEBUG=true) stay out of a normal run.
    tags: 'not @wip and not @must-fail and not @maintenance and not @debug-page',
    format: ['@cucumber/pretty-formatter', 'json:tests/reports/cucumber_report.json'],
    worldParameters: {
      launchUrl: process.env.LAUNCH_URL || 'http://127.0.0.1:8000',
      mailUrl: process.env.MAIL_URL || 'http://127.0.0.1:8125',
      maintenanceSecret: 'webship-maintenance-bypass',
      reuseSessions: true,
      // The browser logs every error page as "Failed to load resource: the server responded with a
      // status of 404" (403, 405, 419, 429, 500, 503): not a fault of the app. The scenarios that open
      // an error page carry @js-off, so the warning mode below stays on for every other page.
      javascript: { mode: 'warn', levels: ['error'] },
      // The waits webship-js adds around each page, scenario and step (milliseconds).
      minWaitTime: { page: 3000, before_scenario: 0, after_scenario: 0, before_step: 0, after_step: 0 },
      users: {
        member: { email: 'member@example.com', password: 'Member-Pass-2026!', name: 'Mia Member' },
        unverified: { email: 'unverified@example.com', password: 'Member-Pass-2026!', name: 'Uma Unverified' },
      },
    },
  },
};
```

On an app from the Webship Workspace (step 1), the accounts are the plugin's: `member: { email:
'member@example.com', password: 'dD.123123ddd', name: 'member' }` and `unverified: { email:
'unverified@example.com', password: 'dD.123123ddd', name: 'unverified' }`, and `mailUrl` is the
project's mailbox, `https://myrustapp.ddev.site:8026` (`MAIL_URL`). Its address goes in `LAUNCH_URL`
(step 5).

**4. A first feature**, `tests/features/first-run.feature`:

```gherkin
Feature: First run
  Scenario: A member logs in and lands on the dashboard
    Given I am a logged in user with the "member" user
    Then I should be on "/dashboard"
    And the navigation should show "Dashboard" as the current page

  @js-off
  Scenario: An address the app does not have answers with the 404 page
    Given I am an anonymous user
    When I go to "/no-such-page-of-the-app"
    Then I should see the 404 error page
    And the page should not show debug information
```

**5. Run it.** Set `LAUNCH_URL` to the address of the app: `http://127.0.0.1:8000` for the build
script's app, `https://myrustapp.ddev.site` for the Workspace's (and `MAIL_URL` to its mailbox).

```bash
LAUNCH_URL=http://127.0.0.1:8000 npm test
```

A green first run prints every step, then the summary (the starter feature of `npx init-webship-js` and
the two scenarios above, passed) and the HTML report it wrote:

```
3 scenarios (3 passed)
9 steps (9 passed)
```

From there, copy the features of [`tests/features/`](tests/features/) (they also ship in the package,
under `node_modules/@webship-js/laravel-rust-steps/tests/features/`). They read no file of their own.

### What the suite tests

The welcome page and its link to the documentation, the version route (JSON) and the API's 404; the
404, 403 (a form sent from another site), 405 and 500 pages with no debug information; the health
route; logging in with the form, a refused password, a page that needs a session, the session through
a reload, logging out, "Remember me", the password field that shows its value on request; registration
refused for an address that is taken, a confirmation that differs, a password the rules refuse, an
empty name; the password reset from the request to the mail, the link, the new password and the login,
a link used twice, an address with no account (the same answer, and no mail); the verification notice
an unverified account is kept on, a new verification link by mail, a tampered link (the 403 page), the
profile of an unverified account; the password confirmation in front of the security settings; the
profile (its details, a new name and the old one back, an address that is taken), the account deletion
dialog refused with a wrong password, the password form (refusals, and a save), the appearance (dark,
kept after a reload, back to the system's); the sidebar, the user menu and the settings navigation;
an accessibility audit of the auth pages, the dashboard and the profile; and the debug page check on a real
debug page (`@debug-page`).

Not tested: completing a registration (the suite never creates an account), verifying an address for
good, deleting an account, and, until `@webship-js/laravel-steps` 2.0.3, the limit on login attempts and the
debug page (`@wip`, see below).

## Install

```bash
npm install --save-dev webship-js @webship-js/laravel-rust-steps
```

Then add its steps to `cucumber.js`, after those of webship-js, as in [From nothing to a green run](#from-nothing-to-a-green-run).

In the [Webship Workspace](https://webship.co/docs/webship-workspace/1.0.x) (container-based, DDEV by default), the [`@webship.co/workspace-laravel-rust`](https://github.com/webship/workspace-laravel-rust) plugin builds a site and wires this pack into its tests: see [its Install section](https://github.com/webship/workspace-laravel-rust#install).

## The test app

[`test-app/`](test-app/) is what the suite needs on top of the installer's app, and nothing more:

- the accounts pages, as React pages of the app's own front end and handlers of its own, each from the
  framework's guides: log in (five attempts a minute for one address), log out, register (password
  rules of production: 12 characters, both cases), forgot and reset password, email verification (the
  notice, a new link, the signed link), the password confirmation (three hours), the dashboard, the
  settings (profile, account deletion, password, appearance);
- an SMTP mailer, so the mail reaches a local mail catcher (the framework's own mailers are hosted
  providers), and mail sent as the request runs (`QUEUE_CONNECTION=sync`, no worker);
- the seeder of the accounts of [Test users](#test-users) (`./app db:seed`; `WEBSHIP_ACCOUNT_PASSWORD`
  sets their password);
- one route, `/test-fixtures/server-error`, a page that fails, for the 500 page and the debug page
  (`WEBSHIP_TEST_FIXTURES=false` leaves it out).

`test-app/apply.sh <app folder>` puts it on a new app; the Webship Workspace plugin for the Rust edition
does the same. It ships in the package too.

## Users and roles

The accounts this suite signs in as, each with a real role of Laravel (Rust) (the build makes them with its own tools).

| User | Role in Laravel (Rust) | What they can do |
| --- | --- | --- |
| `member` | verified email | Dashboard, settings |
| `unverified` | unverified email | Kept on the verification notice |

Roles as Laravel (Rust) documents them: https://laravel.com/docs/starter-kits

## Test users

The accounts the suite logs in as, exactly as `cucumber.js` lists them in `worldParameters.users` (the
`*_EMAIL`, `*_PASSWORD` and `*_NAME` variables replace them). The test app's seeder creates them. They
are placeholder credentials of that throwaway app, not of any real one.

```json
{
  "member": { "email": "member@example.com", "password": "Member-Pass-2026!", "name": "Mia Member" },
  "unverified": { "email": "unverified@example.com", "password": "Member-Pass-2026!", "name": "Uma Unverified" }
}
```

`member` has a verified address; `unverified` has not, so the app keeps it on the verification notice.

## Steps

The steps of `@webship-js/laravel-steps` (see its README), which this pack loads, and one of its own:

### `laravel-rust-app.steps.js` (1)

- `Then the page should say that the app is up`: HTTP 200 and "Application up" in the page's text or
  its title (open the health route first, `When I go to "/up"`). It holds on an app of either edition.

`laravel-rust-defaults.js` is not a step file: it loads the shared steps and teaches them the test app's
notifications (`[data-toast]`, their kind in `data-type`).

## Where the Rust edition's app differs from the PHP edition's

What the features of this pack say differently from those of `@webship-js/laravel-steps`, as the
framework's guides write it:

- The password reset request answers the same way whether or not the address has an account ("If that
  email has an account, we've sent it a reset link."), and a second request within a minute sends no
  second mail, with no error.
- The mails: "Reset password" and "Verify email address" are the links, "This link expires in 60
  minutes." the line about their life.
- The health route says "Application up" in its title only.
- The error pages of the app are titled "Not Found · Laravel" (the code and the text in the page); 405
  comes from the framework's own page. From framework 0.3.0 a form sent from another site gets a 403
  ("CSRF token mismatch."), where 0.2.0 gave a 419.
- The installer's welcome page has no "Log in" or "Register" link.
- The Rust edition (0.3.0) has no maintenance mode: its app has no `down` or `up` command, so this pack
  ships no maintenance feature. It will when the edition has one.
- Its debug page names a panic (`laravel::errors::panic::Panic`, "Panic location") and a `.rs` source line;
  `the page should show debug information` sees them from `@webship-js/laravel-steps` 2.0.3 on, so the
  debug page lane is `@wip` until that release, as is the limit on login attempts.

## Testing this package

```bash
npm ci
npm run test:examples   # every step has five examples; no phrase is ambiguous or names a platform
npm run test:paths      # a feature named on the command line runs alone
SITE_DIR="$PWD/../laravel-rust-app" .github/scripts/build-app.sh
npm test                # the suite; twice in a row it stays green
npm run test:must-fail  # the assertions that must fail do, with a readable message
.github/scripts/app.sh debug && npm run test:debug-page && .github/scripts/app.sh start
```

## Sponsor

Webship-js, its step packs, Webship Workspace and its plugins are free and open source. If they help your team, please [sponsor Webship](https://webship.co/sponsor). Sponsorship keeps them working with every new release of the platforms they test.

## License

MIT, see [LICENSE](LICENSE).

## Logo

The Laravel logo in this README comes from Simple Icons 16.37.0 (CC0-1.0), filled with the colour the
set lists for the brand. The Laravel name and logo are trademarks of their owner; this pack is not
affiliated with or endorsed by them.
