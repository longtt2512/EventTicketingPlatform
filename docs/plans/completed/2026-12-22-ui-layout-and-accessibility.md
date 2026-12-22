# UI layout and accessibility repairs

Date: 2026-12-22

## Status

Completed

## Outcome and scope

Resolve the reported clipping, overflow, obscured links, drawer focus,
HTML and contrast issues across the four portals. Keep audit detail aligned
with the filtered list and verify the original UI workflows and build budgets.

## Context and decisions

The user requested repairs to all findings in the 22 December UI check.
The targets in `docs/03-ui-ux-design.md` (lines 248, 258, 274, 1294–1296
and UX-22) cover 44 px controls, reflow, readable text and keyboard access.
`frontend/README.md` defines the shared shell and event imagery. Preserve
uploaded media, local event times, existing validators and cursor semantics.

- Let fallback covers grow with the title. Use a decorative thumbnail where
  the adjoining heading already gives the event name.
- Reserve the bottom navigation's actual height in the layout. Use a native
  modal dialog for the mobile menu and keep the desktop sidebar in the page.
- Wrap filters according to the space needed by dates and time zones. Clear
  stale audit rows and detail on a valid new query. Keep the saved filters
  and the selected record when requesting another page.
- Load the applicable Sass layers per application. The shared test entry
  loads both layers. The existing Angular budgets apply to all four builds.

## Approach and progress

- [x] Inspect the existing worktree, rendering evidence and local runbook.
- [x] Repair navigation, mobile layout and keyboard behavior.
- [x] Correct HTML semantics, filters and audit selection state.
- [x] Verify production builds, regression tests and live browser behavior.

## Risks and recovery

Compared the frontend against a private copy of the starting worktree to
isolate pre-existing edits. For recovery, revert only the repair hunks.
Used a separate synthetic QA stack per `docs/local-development.md` and
verified shutdown of the eleven owned processes and five QA containers.

## Validation

- `npm --prefix frontend run build:all` passed with zero budget warnings.
  Initial sizes were 490.29 kB for Customer, 493.45 kB for Organizer,
  493.18 kB for Admin and 481.78 kB for Check-in.
- `npm --prefix frontend run test:unit` passed 186/186 in ChromeHeadless
  on the working copy, including ten tests from separate ongoing work.
  The isolated UI changes on top of `d79f468` passed 176/176 and all four
  production builds with the same bundle sizes.
  Regression coverage includes keyboard focus, wrapping ticket titles,
  event-local dates, integer capacity, VND bounds and filtered audit detail.
- On the working copy, the original Playwright workflows passed 65/65 for
  `mockup-ui`, 128/128
  for `ui-review` and 869/869 for `ui-polish` across 48 states. A concurrent
  run hit a screenshot timeout. The standalone rerun passed with the
  original timeout and assertions. A separate test delayed the filtered
  audit response and verified that the old detail disappeared immediately.
- Measured 79 states across widths from 320 to 1600 CSS pixels. All 1,882
  default-size and 1,096 enlarged-text checks fit the page width. The
  enlarged-text checks changed the root font from 14 to 28 px. Checked
  long email addresses, titles up to 200 characters, both role links,
  date and time zone fields, keyboard navigation and 44 px controls.
- Nu HTML Checker found zero errors in four index files and 79 rendered
  snapshots after stripping framework attributes and replacing media URLs.
  Chrome accepted 866 selectors and 947 CSS property-value pairs. Four
  identifier patterns accepted valid input and rejected invalid input.
- The 157 axe-core scans at 390 and 1440 px reported zero violations.
  Empty-state text measured 6.73:1 contrast. In an extra 880 px-high
  viewport, the bottom bar partially covered a row of scrolling categories.
  All 24 keyboard checks brought the focused category fully into view,
  including at that height. The end-of-page role links remained reachable.

## Result

The reported layout, HTML, keyboard and stale-detail issues passed the
targeted rechecks. The tested frontend matched the working copy and
`git diff --check -- frontend` passed. Validation used local Chrome with
emulated touch. Five checkout states used simulated responses. Physical
devices, other browser engines and live camera scanning remain unverified.
