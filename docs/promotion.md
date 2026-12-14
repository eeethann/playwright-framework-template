# Promoting a test to the stable suite

A test starts in `tests/sprint/` with the `@sprint` tag. It moves to `tests/stable/` when it
has shown that it fails only when the product is broken.

## The bar

1. The feature it covers is finished and merged.
2. Every test in the file passes **ten runs in a row with no retries**.
3. No test in the file is marked `test.fail`, `test.fixme` or `test.skip`. A test that documents
   an open defect stays in the sprint suite until the defect is fixed.
4. It uses page objects and test ids, has no fixed waits, and creates the data it needs.
5. It has the right tier.

The script checks 2 and 3. A reviewer checks 1, 4 and 5 in the pull request.

## The steps

```bash
# See whether the file qualifies. Nothing is changed.
npm run promote -- tests/sprint/slow-account.spec.ts

# Move it and change its tag.
npm run promote -- tests/sprint/slow-account.spec.ts --apply

# Confirm the labels and the folder agree, then open a pull request.
npm run lint:tags
```

`PROMOTE_RUNS=20 npm run promote -- <file>` raises the number of runs for a test that touches
something slow or timing-dependent.

## Why ten runs

One green run says little about a test that fails one time in twenty. Ten runs with no retries
catch most tests that are flaky enough to hurt, and take seconds for a single file. It is a
floor, not a proof: a test that fails one time in a hundred will get through, which is why the
stable suite reports any test that needed its CI retry as flaky.

## Going the other way

A stable test that turns flaky is moved back to the sprint suite the same day, with a ticket.
The gate stays trustworthy, and the test stays visible until it is fixed. Deleting the test or
adding retries are both ways of hiding the problem.
