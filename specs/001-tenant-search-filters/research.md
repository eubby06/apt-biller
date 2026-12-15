# Research: Tenant Search and Due-Date Filters

## Existing Project Patterns

### Tenant records and data fetching

- **Decision**: Filter the already-loaded `Tenant[]` returned by `useTenants()`
  in the tenant list view. Do not send search or due-date status parameters to
  the API.
- **Rationale**: The feature is scoped to the existing table, and the current
  query returns the tenant list used by that page. It avoids changes to the
  endpoint contract, query keys, and invalidation behavior.
- **Alternatives considered**: Server-side filtering. Rejected because the
  requested fields and list are already available to the page and server
  support is unspecified.

### Due-soon classification

- **Decision**: Reuse `isAlmostDue()` from `src/dueDate.ts`. Treat its `null`
  result for invalid dates as not almost due when the user selects
  "Not almost due".
- **Rationale**: This preserves the existing table's date boundary rules
  (today through two days ahead) and the clarified specification's invalid-date
  behavior.
- **Alternatives considered**: Implementing a second date calculation or
  excluding invalid dates. Rejected because either would duplicate or change
  existing behavior.

### Filter computation and tests

- **Decision**: Put the pure row-filter operation in a focused
  `src/tenantFilters.ts` helper and test its matching rules in the existing
  Node.js test style.
- **Rationale**: This isolates name normalization and combined-filter logic for
  direct tests, following existing utility/test pairs such as `dueDate.ts` and
  `dueDate.test.mjs`.
- **Alternatives considered**: Embedding all predicates in `Tenants.tsx`.
  Rejected because filter behavior would be harder to test without coupling
  tests to component rendering.

### Controls and styling

- **Decision**: Reuse `src/Button.tsx` for reset. Use a semantic native text
  input and select with Tailwind utility classes matching existing form
  controls.
- **Rationale**: `src/` contains a reusable `Button` but no shared `Input`
  component. Reusing the native control avoids creating an unnecessary
  abstraction while meeting the request to follow existing styling.
- **Alternatives considered**: Adding a new shared `Input` primitive.
  Rejected because this page is the only requested consumer and there is no
  existing input component to reuse.

### TypeScript strictness

- **Decision**: Enable `strict: true` in `tsconfig.app.json` and resolve any
  resulting type errors as part of implementation.
- **Rationale**: This is required by the existing project constitution, though
  the current application config does not yet enable strict mode.
- **Alternatives considered**: Limiting strict checks to the new helper or
  leaving the config unchanged. Rejected because either would leave the
  application below its stated project requirement.

## No External Contract Changes

The feature changes only client-side table controls and visible rows. It adds
no endpoint, persisted field, or route. UI behavior is specified in
`spec.md`; therefore no separate `contracts/` artifact is required.
