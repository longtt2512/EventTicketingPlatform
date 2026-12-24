# Execution Plan: PTIT report and sequence diagrams

Date: 2026-12-24

## Status

Completed on 2026-12-24

## Outcome

Align the editable report and the PTIT DOCX with the five chapters in the
lecturer's outline and the current implementation. Explain precisely how
inventory is released, including failed attempts, expiry and cancellation.

## Context

Use the supplied outline, the current report, the application services in the
working tree, OpenAPI, backend/event-contracts, database migrations, the local
development guide and the dated test records in docs/qa.

## Scope

Revise the report source, the diagrams it embeds and the Word document.
Preserve existing implementation changes and personal fields whose values have
not been supplied.

## Approach

Reconcile the calls, local transactions and asynchronous boundaries. Organize
existing material into five chapters, fill missing sections from evidence,
regenerate the report from its retained PTIT template and verify pagination.

## Risks And Recovery

The working tree contains uncommitted application changes. Use it as the current
implementation. Recover individual report inputs from the task-local baseline
if necessary. The baseline DOCX SHA-256 is in the verification record below.

## Progress

- [x] Inventory existing content, identify discrepancies and save a baseline.
- [x] Update the diagrams and report source.
- [x] Regenerate and verify the DOCX, navigation and page layouts.

## Decisions

- 2026-12-24: Retain the service profiles, data models, original evidence and
  schema appendix. Include the four supplied names and IDs, lecturer and course.
  The user requested blank work cells. Leave the class field blank.
- 2026-12-24: Split checkout from receipt handling, issuance from notification,
  and settlement creation from completion. Include an explicit release sequence.
  Link the contents and lists to native Word bookmarks with PAGEREF fields.

## Validation

- Compared 15 sequence diagrams with the current services and listeners.
  Matched all 31 documented HTTP operations against OpenAPI, 22 Kafka topics
  against the contract and implementation, and 84 tables across nine schemas
  against 36 migrations. PlantUML syntax checks passed for all 33 sources.
- Ran the suites in an isolated copy and verified the hashes of 1,025 inputs
  against the working tree. The Gradle test run passed 207 tests in 22 classes.
  Two expiry scheduler calls reported connection errors for test databases
  after their associated test classes completed. Rerunning the four Commerce
  classes individually passed 47 tests without the scheduler errors.
- Ran npm ci, test:unit and build:all under frontend. All 186 unit tests and
  four builds passed. The browser and API evidence in chapter 5 comes from
  the 2026-12-22 regression record, including both screenshots.
- Rendered and inspected all 84 pages, checked the cover and blank fields,
  and validated 121 internal navigation links with cached page numbers. The
  installed file matched the reviewed copy and the source for 731 paragraphs
  and table rows, 35 images, 77 captions and 85 reference links.

## Result

Baseline DOCX SHA-256
`d26cd339f0b1546fa97759750de678b3bfed12c68dd902ee5ea527c6d86c520e`.

The DOCX and Markdown now cover the requested introduction, five chapters,
conclusion, references and schema appendix. Figure 3.13 on printed page 50
shows Commerce committing the release before Payment receives the order event.
Table 3.1 and section 5.5 explain the retry and expiry cases.

DOCX SHA-256 before the editorial review
`328c81b3e32a833b577d7cb953fd6361bb7e9cd18c1a9716fc6f8a7b7bab0ba6`.

## Final editorial review

The authors requested the removal of source codes in the text, a rewrite of
section 5.6 and the conclusion, and a bibliography with titles and public
links only. The final render has 83 pages. All 121 page references point to
the expected headings or captions. The seven public links opened successfully
and all 35 report images match the files referenced by the Markdown.

Final DOCX SHA-256
`e865d50998f91ea727e80905175946781cbd379b110b1038b0bb4d6b0674ad9a`.
