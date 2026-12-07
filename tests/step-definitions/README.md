# Step definitions

| File | Covers |
| --- | --- |
| `laravel-rust-defaults.js` | Loads the steps of `@webship-js/laravel-steps` (the session, the accounts pages, forms, the frame of the app, the error pages) and adds the test app's notifications to their frame. It registers no step. |
| `laravel-rust-app.steps.js` | What the Rust edition's app says differently, as a phrase that holds on both editions: the health route's answer that the app is up. |

## Rules for a new step

- Check `node_modules/webship-js/tests/step-definitions/` and
  `node_modules/@webship-js/laravel-steps/tests/step-definitions/` first: a step either already
  covers is not added here. Where the Rust edition's page differs, make the shared step hold on both (a
  pull request to `laravel-steps`), or add a phrase here that holds on both; never a second phrase for
  the same thing.
- No step phrase names the framework, its language or a library. A name appears only as an argument a
  step asserts.
- A JSDoc block above the step holds at least five `Example #N:` lines. Run `npm run test:examples`:
  every example must match its own step and no other step loaded with it.
- Find things the way a person does, wait on the page (never on a fixed time), fail with
  `friendly({ message, hint })`, and never create or delete a user.
- Open the page in a real browser before writing or changing its step.
- Give every assertion a scenario in `tests/must-fail/` that makes it fail.
