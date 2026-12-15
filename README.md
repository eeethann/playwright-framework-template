# playwright-framework-template

[![Tests](https://github.com/eeethann/playwright-framework-template/actions/workflows/tests.yml/badge.svg)](https://github.com/eeethann/playwright-framework-template/actions/workflows/tests.yml)

[Latest test report](https://eeethann.github.io/playwright-framework-template/)

A Playwright test framework layout in TypeScript, with a working suite of 28 tests against the
public demo shop at [saucedemo.com](https://www.saucedemo.com).

The tests are the example. The point of the repo is the structure around them: how tests are
sorted into suites, how new tests earn their place, and what the pipeline runs and when. It is
the model I designed for a production test suite, rebuilt here from nothing on a public site.
No code or data from any employer is in it.

## The model

Every test carries two labels.

| Label | Meaning |
|---|---|
| `@stable` | Proven steady. A failure here blocks a merge. |
| `@sprint` | New, or covering work in progress. It runs and reports, and blocks nothing. |
| `@C0` | The product is unusable if this fails: sign in, see products, buy one. |
| `@C1` | A main feature is broken: sorting, the cart, totals, form checks. |
| `@C2` | Everything else: edge cases, secondary screens, accessibility. |

The two kinds of label answer different questions. The suite says how far the *test* can be
trusted. The tier says how much the *feature* matters. A new test for a critical feature is
`@sprint @C0` until it has proved itself.

Three rules keep the model honest, and each one is enforced by code, not by habit:

1. **Every test has exactly one suite and one tier.** `npm run lint:tags` fails the pipeline
   otherwise. It also checks that a `@stable` test lives in `tests/stable/` and a `@sprint`
   test in `tests/sprint/`.
2. **A test moves to the stable suite only by promotion.** `npm run promote` runs the file ten
   times with no retries and moves it only if every run passed. See
   [docs/promotion.md](docs/promotion.md).
3. **The sprint suite never gets a retry.** Its job is to show every failure. The stable suite
   gets one retry in CI only, because the site is reached over the public internet, and a test
   that needed it is reported as flaky.

More on the reasoning is in [docs/suite-model.md](docs/suite-model.md).

## What the pipeline does

```
push or pull request
        |
   Checks and C0          type check, label check, the 3 C0 tests
        |
   +----+-----------------------+
   |                            |
Stable suite              Sprint suite
(blocks the merge)        (reports, does not block)
   |
Allure report published
```

The C0 tests run first because they are the cheapest way to learn that nothing else is worth
running. The workflow uses no secrets, its token can only read the code, and every action is
pinned to an exact commit.

## What is in the suite

| Area | Tests | Shows |
|---|---|---|
| Login | 6 | Starting signed out, error messages, a loop of required-field cases |
| Product list | 9 | Comparing the page with a data file, four sort orders from one loop |
| Cart | 3 | Seeding the cart through browser storage instead of clicking |
| Checkout | 6 | One full walk through the screens; totals worked out in whole cents |
| Accessibility | 2 | axe-core against WCAG 2.1 A and AA, with a list of known breaks per page |
| Sprint | 2 | A timing test on probation, and an open defect kept as an expected failure |

## How it is put together

```
src/
  pages/        one class per screen; tests never hold a selector
  data/         the catalogue, the accounts, and a customer factory
  fixtures.ts   hands page objects to tests, and seeds the cart
  storage.ts    where the saved login session lives
tests/
  auth.setup.ts logs in once and saves the session
  stable/       the suite that gates a merge
  sprint/       tests on probation
scripts/
  check-tags.mjs   the label check
  promote.mjs      the promotion check
```

A few choices worth pointing out:

- **Log in once.** `auth.setup.ts` signs in and saves the session with `storageState`. Every
  other test starts signed in. Only the login tests use the login form.
- **Set up state without the screen.** The `seedCart` fixture writes the cart into browser
  storage before the page loads. A checkout test then starts at checkout. One C0 test still
  walks the whole path by hand, because someone has to.
- **Compare with data, not with the page.** Sort tests compare the page with a sorted copy of
  `src/data/products.ts`. A test that reads the page, sorts what it read, and compares the two
  passes on an empty page.
- **Test ids first.** Locators use `getByTestId` (the site's attribute is `data-test`), then
  roles. No CSS paths.
- **Open defects stay visible.** `tests/sprint/known-defect.spec.ts` states the right
  behaviour and is marked as expected to fail. The run stays green while the defect is open
  and turns red on the day it is fixed.

## Run it

Needs Node 20 or newer.

```bash
npm ci
npx playwright install chromium

npm test              # the stable suite
npm run test:c0       # only the C0 tests
npm run test:c1       # C0 and C1
npm run test:sprint   # the sprint suite
npm run lint:tags     # check the labels
npm run promote -- tests/sprint/slow-account.spec.ts
npm run report        # build the Allure report from the last run
```

The accounts are the ones printed on the demo site's own login page, so the repo holds no
secrets. In a real project the password comes from the environment: a `.env` file locally and
the pipeline's secret store in CI. `src/data/users.ts` reads `DEMO_PASSWORD` to show where that
goes.

## Limits

- The site is a demo and belongs to Sauce Labs. If it changes or goes down, these tests fail
  through no fault of their own. A real suite would run against an environment the team owns.
- One browser. Adding Firefox and WebKit is a few lines in `playwright.config.ts`; I left them
  out to keep the load on someone else's site small.
- No visual comparison. Baseline images differ between machines, and without a fixed container
  image they would make this pipeline flaky.

## Licence

MIT. See [LICENSE](LICENSE).
