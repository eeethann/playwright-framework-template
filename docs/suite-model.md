# The suite model

## The problem it solves

A single test suite is asked to do two jobs that pull against each other.

- It has to **gate releases**. For that, a failure must mean the product is broken. People stop
  reading a suite that fails for other reasons, and then it gates nothing.
- It has to **take in new tests quickly**, while the feature is being built. New tests are the
  least proven: the feature is still moving, and so are its selectors and its data.

Put both in one suite and the new tests make the gate noisy. Hold new tests back until they are
perfect and the feature ships with no automated cover.

## Two suites

So there are two suites, with different rules.

| | Stable | Sprint |
|---|---|---|
| Purpose | Gate a merge or a release | Cover work in progress |
| A failure means | The product is broken, until shown otherwise | Look at it; the test may be wrong |
| Blocks the pipeline | Yes | No |
| Retries | One, in CI only | None |
| How a test gets in | Promotion only | Written straight in |

A failing sprint test is still looked at every day. It is not a place to forget tests. A test
that sits in the sprint suite for more than a couple of sprints is either fixed, promoted or
deleted.

## Tiers

The tier says how much the feature matters, not how good the test is.

| Tier | The question | When it runs |
|---|---|---|
| C0 | Can a customer use the product at all? | First, on every push. Also the right set for a check after a deployment or a hotfix. |
| C1 | Does each main feature work? | On every push, after C0 passes. |
| C2 | Do the edges and the secondary screens work? | On every push here. In a large suite, nightly. |

Keep C0 small. It should finish in about a minute. If everything is C0, nothing is. In this
repo 3 of 28 tests are C0.

To decide a tier, ask what happens if the feature is broken in production for a day:

- Customers cannot sign in or cannot buy: C0.
- Customers can buy, but a main feature misleads or blocks them (a wrong total, a cart that
  loses items): C1.
- Customers are annoyed or have another way to do it: C2.

## Why the labels are checked by a script

Labels that depend on people remembering them drift. A test with no suite tag runs nowhere, and
nobody notices, because a test that does not run does not fail. `scripts/check-tags.mjs` reads
the test list from Playwright itself and fails the pipeline when a test has no suite, no tier,
two of either, or sits in the wrong folder.
