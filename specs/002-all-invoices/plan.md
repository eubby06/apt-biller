# Implementation Plan: All Invoices

**Branch**: `main` (active feature: `002-all-invoices`) | **Date**: 2026-12-15 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-all-invoices/spec.md` and the
requested Laravel pagination, TanStack Query, Axios, Tailwind, and URL page
state approach.

## Summary

Add a protected All Invoices page and navigation entry. Fetch one page of
invoices at a time from the existing Laravel invoice endpoint, map validated
DTOs into a display model, and reuse the tenant invoice table and its SMS,
Edit, and Delete actions without showing a due date. Include totals on both
lists and tenant names on All Invoices. Use the URL's `page` search parameter for navigation
and Laravel's pagination metadata for page controls, empty/error states, and
out-of-range recovery.

## Technical Context

**Language/Version**: TypeScript ~5.7.2, strict mode; React 19.

**Primary Dependencies**: React Router 7, TanStack Query 5, Axios 1, Tailwind CSS
4; reuse existing dependencies and the authenticated Axios client.

**Storage**: Existing Laravel service owns invoice data; no new frontend
persistence or local invoice store.

**Testing**: Existing Node.js test runner and TypeScript transpilation/mocking
patterns; `npm run lint`, `npm run build`, `node --test tests/*.test.mjs`.

**Target Platform**: Authenticated browser application, including narrow
screens and keyboard navigation.

**Project Type**: React frontend consuming an external Laravel REST API.

**Performance Goals**: Retrieve only the requested 10-item page; avoid
fetching all invoices to paginate locally. No unrequested latency target.

**Constraints**: Preserve the source's ordering, do not display due dates,
retain existing tenant/status invoice flows, handle failures explicitly, and
keep the active page in search params.

**Scale/Scope**: All authorized invoices, 10 per page; existing SMS, Edit, and
Delete actions; no page-size selection, search, filters, or export. Use bounded
page-number controls so large page counts do not render an unbounded number of
buttons.

**Integration prerequisite**: This repository contains no Laravel backend or
verified paginated response. Confirm that `GET /invoices` accepts the requested
page and page size and supplies the metadata and tenant fields in
[contracts/invoices.md](./contracts/invoices.md). If not, coordinate a
backwards-compatible backend change before completing the feature; do not
silently assume a list response is paginated.

## Constitution Check

*Pre-research: PASS. Post-design: PASS, subject to the external contract prerequisite above.*

- **Strict TypeScript / type-only imports**: Define explicit DTO, pagination,
  and frontend model types; validate external values and avoid unsafe casts or
  `any`.
- **Component organization**: Keep the route component, hook, and focused
  mapping helpers in the existing flat `src/` layout; use PascalCase for the
  component.
- **Routing and data**: Register the page within the existing protected route
  and layout; use the shared authenticated Axios client and a TanStack Query
  key that includes the page. Invalidate all-invoice pages on invoice create,
  update, and delete without changing existing invalidations.
- **Verified changes**: Add focused tests for response mapping, URL pagination,
  page state, error handling, and invalidation; run lint, build, and the full
  existing test suite. Report pre-existing failures independently.
- **Project constraints**: Reuse Tailwind conventions and existing packages; no
  backend or dependency changes are presumed.

## Project Structure

### Documentation (this feature)

```text
specs/002-all-invoices/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/invoices.md
```

### Source Code (repository root)

```text
src/
├── App.tsx              # protected route
├── Layout.tsx           # navigation entry
├── AllInvoices.tsx      # list, states, and pagination UI
├── InvoiceTable.tsx     # shared invoice table and actions
├── useInvoices.tsx      # paginated query and cache invalidation
├── invoicePage.ts       # DTO validation/mapping and page parameter helpers
├── api.ts               # existing authenticated Axios client
├── FormatCurrency.tsx   # existing monetary display convention
└── types.ts             # shared types where appropriate
tests/
├── invoicePage.test.mjs
├── allInvoices.test.mjs
└── existing invoice/query tests as appropriate
```

**Structure Decision**: Extend the existing single frontend; the backend is a
separate integration dependency and must not be invented within this repository.
Helper file names are design targets, not new infrastructure requirements.

## Complexity Tracking

No constitution violations or exceptions identified.
