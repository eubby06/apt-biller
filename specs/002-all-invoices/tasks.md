---

description: "Implementation tasks for the All Invoices page"
---

# Tasks: All Invoices

**Input**: Design documents in `specs/002-all-invoices/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md),
[research.md](./research.md), [data-model.md](./data-model.md),
[contracts/invoices.md](./contracts/invoices.md), and [quickstart.md](./quickstart.md)

**Tests**: The specification includes acceptance tests and the constitution
requires focused automated tests. Write each test before its implementation.

**Organization**: Tasks are grouped by user story; `[P]` marks independent
tasks touching different files.

## Phase 1: Setup

- [ ] T001 Verify the external Laravel invoice contract with authorized test data, including page size, metadata, tenant names, stable ordering, and existing tenant/status consumers; record verified behavior or the blocking discrepancy in `specs/002-all-invoices/contracts/invoices.md`.

**Checkpoint**: Live verification is deferred at the user's request. Proceed
against the supplied contract without claiming the service has been verified;
T001 and end-to-end verification remain outstanding.

## Phase 2: Foundational

- [X] T002 [P] Add failing DTO and pagination-envelope mapping tests, including malformed metadata, missing display values, zero amount, numeric strings, duplicate IDs, and preserved ordering in `tests/invoicePage.test.mjs`.
- [X] T003 [P] Add failing query tests for authenticated request parameters, per-page query keys, errors, and create/update/delete invalidation without breaking existing invalidations in `tests/allInvoicesQuery.test.mjs`.
- [X] T004 Implement invoice mapping and pagination metadata validation in `src/interfaces/invoice.ts` and `src/useInvoices.tsx`, applying [data-model.md](./data-model.md) constraints for `InvoiceDTO.id`, `InvoiceDTO.invoice_number`, `InvoiceDTO.billing_month`, `InvoiceDTO.total`, `InvoiceDTO.status`, `InvoiceDTO.tenant`, `Invoice.id`, `Invoice.invoiceNumber`, `Invoice.tenant.name`, `Invoice.billingMonth`, `Invoice.total`, `Invoice.status`, `PaginatedInvoices.data`, `PaginatedInvoices.currentPage`, `PaginatedInvoices.lastPage`, and `PaginatedInvoices.total`.
- [X] T005 Implement the paginated TanStack Query using the shared Axios client and add all-invoice cache invalidation for create, update, and delete in `src/useInvoices.tsx`; preserve existing invoice query behavior.

**Checkpoint**: A validated page can be requested, mapped, and refreshed
without silently converting errors into empty results.

## Phase 3: User Story 1 - View invoices across tenants (Priority: P1)

**Goal**: Show the first page of authorized invoices across tenants.

**Independent Test**: With invoices from multiple tenants, open the protected
page and verify the five requested fields, placeholders, source order, and
absence of a due-date column.

- [X] T006 [P] [US1] Add failing list-rendering tests for multiple tenants, five columns, missing-value placeholders, source order, and no due-date column in `tests/allInvoices.test.mjs`.
- [X] T007 [P] [US1] Add failing tests for the protected All Invoices route and navigation entry in `tests/allInvoicesNavigation.test.mjs`.
- [X] T008 [US1] Implement the responsive Tailwind invoice table, existing currency formatting, and missing-value placeholders in `src/AllInvoices.tsx`.
- [X] T009 [P] [US1] Register the All Invoices page under the existing protected layout in `src/App.tsx`.
- [X] T010 [P] [US1] Add an All Invoices link to the authenticated navigation in `src/Layout.tsx`.

**Checkpoint**: The first page is independently accessible and displays the
requested invoice details.

## Phase 4: User Story 2 - Navigate invoice pages (Priority: P2)

**Goal**: Navigate pages with URL-synchronized controls and recover from
invalid or outdated page selections.

**Independent Test**: With 21 ordered invoices, navigate pages 1–3 using
Previous, Next, page numbers, direct URLs, reload, and browser back/forward.

- [X] T011 [P] [US2] Add failing tests for page parameter parsing, invalid or duplicate values, bounds, and bounded page-number selection in `tests/invoicePageNavigation.test.mjs`.
- [X] T012 [P] [US2] Add failing UI tests for Previous, Next, page numbers, boundary controls, URL/history synchronization, and recovery after the page count shrinks in `tests/allInvoicesPagination.test.mjs`.
- [X] T013 [US2] Implement URL page parsing and bounded page-number helpers in `src/invoicePage.ts` according to page selection and `PaginatedInvoices.currentPage`, `PaginatedInvoices.lastPage`, and `PaginatedInvoices.total` in [data-model.md](./data-model.md).
- [X] T014 [US2] Connect React Router search params, query page selection, bounded pagination controls, normalization, and out-of-range recovery in `src/AllInvoices.tsx`.

**Checkpoint**: Every invoice is reachable once for an unchanged collection,
and URL, selected page, and displayed rows agree.

## Phase 5: User Story 3 - Understand list state (Priority: P3)

**Goal**: Make loading, empty, and failed requests distinguishable and
recoverable.

**Independent Test**: Simulate a delayed request, a successful empty result,
and a failed request followed by a successful retry.

- [X] T015 [US3] Add failing tests for loading, empty, error, retry, and avoiding stale rows from another selected page in `tests/allInvoicesStates.test.mjs`.
- [X] T016 [US3] Implement distinct accessible loading, empty, and error states with retry in `src/AllInvoices.tsx`, preserving correct page recovery.

**Checkpoint**: A failed request is never presented as an empty list and retry
shows the new result.

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T017 Verify narrow-screen and keyboard pagination behavior plus all manual scenarios in `specs/002-all-invoices/quickstart.md`; record any backend integration limitations.
- [ ] T018 Run `npm run lint`, `npm run build`, and `node --test tests/*.test.mjs` as documented in `specs/002-all-invoices/quickstart.md`; report failures separately from the known prior test baseline.

## Dependencies & Execution Order

- T001 is deferred by user request; T002 and T003 can run in parallel. T004
  follows T002 and T005 follows T003 and T004.
- US1 follows the foundation. T006 and T007 can run in parallel before T008;
  T009 and T010 can run in parallel after T008.
- US2 follows US1's page shell and the foundation. T011 and T012 can run in
  parallel; T013 follows T011, and T014 follows T012 and T013.
- US3 follows the page shell; execute after US2 to avoid concurrent changes to
  `src/AllInvoices.tsx`. T015 precedes T016.
- T017 and T018 follow implementation and the integration prerequisite.

## Parallel Examples

- **US1**: Write T006 and T007 independently; after T008, perform T009 and
  T010 in separate files.
- **US2**: Write T011 and T012 independently, then implement the helper before
  wiring it to the page.
- **US3**: T015 and T016 are sequential; do not parallelize edits to the same
  page component.

## Implementation Strategy

Deliver the first-page listing as the MVP after setup and foundation; then add
URL-synchronized pagination and distinct request states. Validate each story
independently, and complete final checks before declaring the feature done.
