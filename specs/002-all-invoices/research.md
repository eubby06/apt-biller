# Research: All Invoices

## Invoice endpoint and compatibility

- **Decision**: Use the existing authenticated `/invoices` endpoint with
  `page` and `per_page=10`, subject to confirming the contract in
  [contracts/invoices.md](./contracts/invoices.md) against the actual service.
- **Rationale**: The user requested standard Laravel pagination and the current
  `useInvoices.tsx` already calls this endpoint through the shared client.
  Existing tenant/status consumers expect `response.data.data` to be an array;
  that does not prove pagination metadata exists or that the parameter is
  honored.
- **Alternatives considered**: Fetching every invoice and slicing in the
  browser conflicts with server pagination; silently treating a plain array as
  a complete page could omit records. Replacing the endpoint response without
  considering existing consumers risks regressions.

## Mapping and error behavior

- **Decision**: Validate the paginator envelope at the network boundary, map
  each row into a small frontend model, and keep unavailable display values
  explicitly missing for placeholder rendering.
- **Rationale**: Existing types identify `invoice_number`, `billing_month`,
  `total`, `status`, and nullable `tenant`; data from a remote service must not
  be trusted solely through a TypeScript annotation. Malformed pagination
  metadata is an error, not an empty list.
- **Alternatives considered**: Reusing the full invoice object directly couples
  the screen to unrelated fields; defaulting malformed data to empty results
  hides failures.

## Page navigation and cache

- **Decision**: Use React Router search params as the page source of truth and
  a query key containing the page and fixed page size. Preserve unrelated
  params, use history for user navigation, and replace invalid/out-of-range
  page values when normalizing.
- **Rationale**: This supports links, reloads, and browser back/forward without
  maintaining competing page state. Invalidate the page query prefix after
  create, update, and delete so revisits do not retain stale totals or rows.
- **Alternatives considered**: Component-only page state loses navigation
  context; one shared query key can show another page's cached data.

## Ordering and pagination controls

- **Decision**: Do not sort the returned rows in the frontend. Require the
  service's existing ordering to remain stable across requests for an unchanged
  collection; use metadata for boundaries and a bounded page-number window.
- **Rationale**: The user explicitly chose the invoice source's order, and
  local sorting of individual pages cannot provide a consistent global order.
- **Alternatives considered**: Sorting on the client or inventing a new default
  order changes the agreed behavior.
