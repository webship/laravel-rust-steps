'use strict';

// What this pack brings along for every scenario. Not a step file.
//
//   1. The steps of @webship-js/laravel-steps. The Rust edition's app and its
//      test app (test-app/) answer with the pages, fields, hooks and messages
//      of the official starter kits, so the login by a handle of the users
//      registry, logging out, who is signed in, the errors under a field, the
//      user menu, the navigation, the appearance, the password reset through
//      the mail and the framework's error pages come from that pack, which
//      this package depends on and loads here: one `require` glob in
//      cucumber.js is enough. A project that lists the Laravel pack's glob as
//      well is fine while npm installed one copy of it (Node loads a file
//      once); a second, nested copy registers every step twice, so drop that
//      glob then.
//
//   2. The notifications of the test app, added to the Laravel pack's frame:
//      a toast with `data-toast` whose kind is its `data-type`. The Laravel
//      pack's notification steps then read them.

const fs = require('fs');
const path = require('path');

const LARAVEL_STEPS_DIR = path.join(path.dirname(require.resolve('@webship-js/laravel-steps/package.json')), 'tests', 'step-definitions');

const { FRAME } = require('@webship-js/laravel-steps/tests/step-definitions/laravel-helpers');
if (!FRAME) {
  throw new Error('@webship-js/laravel-rust-steps needs @webship-js/laravel-steps 2.0.1 or later (its helpers export FRAME). Run: npm install @webship-js/laravel-steps@latest');
}

/** Add values to a list of FRAME once (a second load of this file adds nothing). */
function addOnce(list, values) {
  for (const value of values) {
    const key = JSON.stringify(value);
    if (!list.some((item) => JSON.stringify(item) === key)) list.push(value);
  }
}

addOnce(FRAME.notifications, [{ selector: '[data-toast]', typeAttribute: 'data-type' }]);

for (const file of fs.readdirSync(LARAVEL_STEPS_DIR).filter((f) => f.endsWith('.js')).sort()) {
  require(path.join(LARAVEL_STEPS_DIR, file));
}

module.exports = { LARAVEL_STEPS_DIR };
