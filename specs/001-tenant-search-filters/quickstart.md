# Quickstart: Tenant Search and Due-Date Filters

## Prerequisites

- Node.js and the repository dependencies are installed.
- The application can load the existing tenant list through its current API.

## Automated Validation

Run the focused filtering test:

```sh
node --test tests/tenantFilters.test.mjs
```

Run all repository tests:

```sh
node --test tests/*.test.mjs
```

Run lint and TypeScript/production build:

```sh
npm run lint
npm run build
```

Expected outcomes: filter tests pass for empty and partial name searches,
case-insensitive matching, all due-date choices, invalid dates, combined
filters, and empty/reset results. Lint and build complete without errors.

## Manual Browser Validation

1. Start the development server with `npm run dev`, sign in, and open the
   Tenants page.
2. Confirm the search field and due-date status selector appear above the
   existing table; existing columns, actions, and loading/error behavior remain
   intact.
3. Search for a full or partial tenant name, then repeat with different casing
   and surrounding spaces. Confirm matching rows remain.
4. Choose "Almost due", "Not almost due", and "All". Confirm rows follow the
   existing due-date indicator, with invalid dates included in "Not almost due".
5. Apply a name and due-date filter combination that yields no rows. Confirm a
   no-results message and reset button are shown.
6. Activate reset. Confirm the name is cleared, status returns to "All", and
   all loaded tenants return.
7. Confirm that an actually empty tenant list without active filters does not
   display the filtered no-results state.

For entities and filter rules, see [data-model.md](./data-model.md). For
acceptance scenarios, see [spec.md](./spec.md).
