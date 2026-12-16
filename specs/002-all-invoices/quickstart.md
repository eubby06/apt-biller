# Quickstart: All Invoices

## Prerequisites

- Node.js capable of running the repository's existing TypeScript-aware Node
  tests; installed project dependencies.
- A reachable Laravel service configured through `VITE_API_URL`, an authorized
  account, and test invoices across at least two tenants.
- Verify the actual service against [the invoice contract](./contracts/invoices.md),
  including pagination, stable ordering, tenant names, and compatibility with
  the existing tenant/status views. Use test data only.

## Automated validation

From the repository root after implementation:

```sh
npm run lint
npm run build
node --test tests/*.test.mjs
```

Focused tests should additionally cover DTO validation and unavailable fields,
page query keys and mutation invalidation, URL navigation/history, loading,
empty/error/retry, bounds, and shrinking totals.

## Manual validation

1. Start the frontend with `npm run dev`, sign in, and open All Invoices from
   navigation. Verify invoice number, tenant name, billing period, amount,
   reading dates and values, status, and SMS/Edit/Delete actions match the
   tenant invoice table; no due-date column is shown.
2. With 21 invoices, verify 10, 10, and 1 rows across pages 1–3, preserving the
   source's order and showing each invoice exactly once. Check Previous, Next,
   page numbers, current-page indication, and disabled boundaries.
3. Open a page-2 URL, reload, navigate to another page, then use browser
   back/forward. Verify the URL, selected page, and displayed rows agree.
   Try invalid and out-of-range `page` values and verify normalization.
4. Delay a request, return an empty collection, and force a failed request in
   separate runs. Verify distinct states and successful retry, then remove
   enough test invoices to make the current page disappear and verify
   recovery.
5. Use SMS and Edit for invoices from different tenants and verify the
   destination. Cancel and confirm Delete, then verify the All Invoices list
   remains open and refreshes. Check tenant and dashboard invoice views still
   work.
6. Open a tenant's invoices and check previous, next, numbered pages, browser
   history, and recovery after deleting the last invoice on the final page.
   Verify the invoice form still receives its tenant invoice data.
7. On a mobile viewport, verify All Invoices cards show tenant, billing month,
   total amount, status, and actions. On desktop, verify the full table remains visible.

The last recorded baseline before this plan had three unrelated existing UI
test failures due to missing `getDueDate` test mocks. Re-run checks and report
the current results rather than assuming that baseline remains unchanged.
