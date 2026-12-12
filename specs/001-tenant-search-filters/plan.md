# Implementation Plan: Tenant Search and Due-Date Filters

**Branch**: `001-tenant-search-filters` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-tenant-search-filters/spec.md`

## Summary

Add client-side name and due-soon filters to the existing tenants table. Keep
tenant data fetching in the current TanStack Query hook, reuse the existing
`Button` for reset, and use native search/select controls styled with the
project's Tailwind classes. Render a distinct no-results state only when active
filters eliminate all loaded tenant rows.

## Technical Context

**Language/Version**: TypeScript ~5.7.2, React 19

**Primary Dependencies**: Vite 8, React Router 7, TanStack Query 5, Axios 1,
Tailwind CSS 4

**Storage**: No new persistence; tenant data remains fetched from the existing
API and cached by TanStack Query.

**Testing**: Node.js built-in test runner (`node --test tests/*.test.mjs`),
TypeScript/Vite production build (`npm run build`), and ESLint (`npm run lint`).

**Target Platform**: Existing browser-based React application.

**Project Type**: Single frontend web application.

**Performance Goals**: Filtering the loaded tenant collection should update
immediately during normal user interaction.

**Constraints**: Preserve the existing `Tenant` data shape and query behavior.
Use the existing Tailwind utility conventions and `Button`. No shared `Input`
component exists in `src/`; use a native input styled in the same conventions
instead of introducing a duplicate UI primitive. Invalid due dates follow the
specification's not-almost-due rule.

**Scale/Scope**: One existing tenants table page and its loaded rows; no API,
database, or routing changes.

## Constitution Check

- **Strict TypeScript**: The feature must use explicit types and avoid unsafe
  casts. The constitution requires `strict: true` in `tsconfig.app.json`, but
  the current configuration does not enable it. The implementation plan
  includes enabling strict mode and resolving any resulting compiler errors so
  the repository meets the project gate.
- **Type-only imports**: Use `import type` for `Tenant` and other type-only
  references.
- **Component organization**: Keep the route page in `src/Tenants.tsx` and
  follow existing flat source/test organization. A small pure filtering helper
  in `src/tenantFilters.ts` is justified to make the filter rules independently
  testable, following the existing `src/dueDate.ts` utility pattern.
- **Routing and data patterns**: Keep `useTenants()` as the sole source of
  tenant records; filters are local view state and do not alter query keys,
  requests, or cache invalidation.
- **Verified changes**: Add focused filtering tests and run the linter, build,
  and complete existing test command.

**Gate result**: Pass with the strict-mode configuration correction included in
the implementation scope. No new dependency or external contract is needed.

## Project Structure

### Documentation (this feature)

```text
specs/001-tenant-search-filters/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── Tenants.tsx              # Existing tenant table; local filter controls and filtered rows
├── Button.tsx               # Existing reset button
├── dueDate.ts               # Existing due-soon classification
├── tenantFilters.ts         # Pure name/status filtering for loaded Tenant records
├── types.ts                 # Existing Tenant interface; unchanged
└── useTenants.tsx           # Existing TanStack Query hook; unchanged

tests/
├── tenantFilters.test.mjs   # Focused name/status/combined/reset-result behavior
└── dueDate.test.mjs         # Existing due-date boundary coverage

tsconfig.app.json            # Enable required strict TypeScript checking
```

**Structure Decision**: Keep the current single Vite React application and
flat `src/` layout. Add only a focused pure utility and its test; do not create
a reusable input component for one page. No API contract changes are planned,
so no `contracts/` directory is required.

## Complexity Tracking

No constitution violations or additional architectural complexity are
proposed. The one helper module keeps filtering deterministic and independently
testable without introducing state-management or UI abstractions.
