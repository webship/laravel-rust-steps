'use strict';

// Steps for what the apps of the framework's newer editions say differently
// from the PHP edition, written so that they hold on both.

const { Then } = require('@cucumber/cucumber');
const { friendly } = require('webship-js/tests/step-definitions/webship');
const { budget, clean, currentPath, documentStatus } = require('@webship-js/laravel-steps/tests/step-definitions/laravel-helpers');

require('./laravel-rust-defaults');

const UP = /\bApplication up\b/i;

// The step packs of the framework's newer editions (Go, Rust) carry the same phrase: when a project
// loads more than one of them, the first registers it, and the others leave it at that.
const REGISTERED = Symbol.for('webship-js/laravel-editions/app-up-step');

if (!global[REGISTERED]) {
  global[REGISTERED] = true;
/**
 * Assert that the page on screen is the health route's answer that the app
 * is up: HTTP 200 and "Application up" in its text or in its title (one
 * edition prints the words, the other only titles its page with them).
 * Open the health route first (I go to "/up").
 *
 * Example #1: Then the page should say that the app is up
 * Example #2: Then the page should not say that the app is up
 * Example #3: And the page should say that the app is up
 * Example #4: But the page should not say that the app is up
 * Example #5: And the page should not say that the app is up
 */
Then(/^the page should( not)? say that the app is up$/, async function (notCase) {
  const deadline = Date.now() + budget(this);
  let seen;
  for (;;) {
    const status = await documentStatus(this);
    const title = clean(await this.page.title().catch(() => ''));
    const text = clean(await this.page.evaluate(() => (document.body ? document.body.innerText : '')).catch(() => ''));
    seen = { status, title, text };
    const up = status === 200 && (UP.test(title) || UP.test(text));
    if (notCase ? !up : up) return;
    if (notCase || Date.now() > deadline) break;
    await this.page.waitForTimeout(200);
  }
  const what = `HTTP ${seen.status === null ? '(status unknown)' : seen.status}, title "${seen.title}", text "${seen.text.slice(0, 120)}"`;
  throw friendly({
    message: notCase
      ? `Expected the page not to say that the app is up, but it does (${what}) at ${currentPath(this)}.`
      : `Expected the page to say that the app is up (HTTP 200 and "Application up"), but it shows ${what} at ${currentPath(this)}.`,
    hint: 'Open the health route first (I go to "/up"); it answers 200 once the app has started, maintenance mode or not.',
  });
});
}
