# Execution Plan: generated Playwright cases and full local regression

Date: 2026-12-22

## Status

Completed

## Outcome

Add reproducible cases using systematic test design, execute them and rerun
the existing Playwright workflows on the corrected application.

## Context

The owner requested new cases and a full rerun following the
[sixteen fixes](../completed/2026-12-22-d79f468-regressions.md).
[Test strategy](../../08-test-strategy.md), [business rules](../../02-business-rules.md),
accepted local decisions 0001–0005 and 0007, and the owner's regression report
define expected behavior. Follow the [local runbook](../../local-development.md).

## Scope

Local browser and integration flows across the four portals, plus native
regression suites and a traceable case catalogue. Use the existing Playwright
CLI, synthetic accounts and independently identifiable test data.

## Approach

Generate cases from partitions, boundaries, decision tables, state changes and
parameter pairs. Include adverse timing, concurrent activity and error recovery.
Verify observable outcomes, collect failures and check case coverage against
the generated inventory.

## Risks And Recovery

Use an isolated Compose project with separate infrastructure ports. Avoid
overlapping writes to shared accounts, service state or configuration. Keep
fixture credentials and raw logs in the private runtime. Recreate affected
fixtures on retries and stop owned processes and containers after validation.

## Progress

- [x] Inventory the existing test strategy, individual runners and authority.
- [x] Implement the test design, test data and executable checks.
- [x] Execute the full browser suite and inspect failures.
- [x] Verify native suites, reports and cleanup.

## Decisions

- Use the local provider and fixed test accounts created by Phase 1. Exercise
  the actual Angular clients and services using fresh local fixtures.
- Generate 75 cases in 17 groups with stable keys. Verify all 48 pairwise
  interactions independently against the five parameter domains.
- The checkout minimum is six seconds on this stack. Measure the deadline
  against server time using the seconds displayed by the application.
- Use immutable report snapshots only after the event version is projected.
  A trial captured an empty snapshot before the new event reached Discovery.
- Reproduce the delayed reminder by scheduling one synthetic pending row.
  Exercise ticket issuance, cancellation, delivery and suppression in the
  running services. Restore both the notification process and profile locale.
- Existing workflows need to exercise the current UNKNOWN and unavailable-QR
  controls. Schedule late evidence before expiry and present real ticket pixels
  to the decoder at several rotations to cover the simulated-camera path.

## Validation

Run the tests through the repository CLI workflows, Gradle, Angular and
the generated-case runner. Record independent cases separately from checks.

## Result

- The generated suite passed 75/75 cases with 582 checks in 17 groups.
  It covers BUG-01 through BUG-16, including a ten-context checkout start,
  response loss for the last seat, exact PDF identifiers, and both languages.
  All six pairwise rows matched the wallet IDs, per-tier quantities and one
  applied database transaction. Independent enumeration covered 48/48 pairs.
- Fourteen existing workflows passed 2,037 browser checks, including 17 in
  authoring recovery and the 11 visual and reduced-motion checks now included
  in the 79 payment-method assertions. Phase 5 added four API checks.
- All 207 Gradle and 181 Angular tests passed. Four frontend builds completed
  with size warnings for the initial bundles and three SCSS files.
- Compared the tested sources with the working tree. The isolated setup used
  alternate infrastructure ports and headless Chrome. Verified the original
  payment settings, restored language, and notification process, then stopped
  the eleven launcher processes and both owned Compose projects.
- Checked CSV and JSON entries against the generated catalogue. Tested the
  HTML search, technique filter, download, 36 links and four widths. The
  local archive contains the report, 32 captures and four data files.
  See [test design and commands](../../qa/2026-12-22-playwright-regression.md).
