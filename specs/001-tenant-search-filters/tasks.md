# Tasks: Tenant Search and Due-Date Filters

**Input**: Design documents from `/specs/001-tenant-search-filters/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Tests**: Focused automated tests are required by the project constitution and
implementation plan. Add them before the corresponding implementation tasks.

**Organization**: Tasks are grouped by user story and ordered by priority. The
stories share the tenant list page and filter helper, so later stories depend
on the preceding page integration.

## Phase 1: Setup

**Purpose**: Apply the project's required TypeScript compiler baseline.

- [X] T001 Enable `strict: true` in `tsconfig.app.json` to meet the project constitution.

---

## Phase 2: Foundational

**Purpose**: Ensure the strict compiler baseline is clean before feature work.

- [X] T002 Run `npm run build` and fix any strict-mode compiler diagnostics in the affected `src/**/*.ts` and `src/**/*.tsx` files.

**Checkpoint**: Strict TypeScript build passes; user-story work can begin.

---

## Phase 3: User Story 1 - Find Tenants by Name (Priority: P1) 🎯 MVP

**Goal**: Search tenant names and show only rows whose names match the search.

**Independent Test**: Search for full and partial names, including different
letter casing and surrounding spaces, and verify only matching rows remain.

### Tests for User Story 1

- [X] T003 [US1] Add focused name-filter tests for empty, partial, case-insensitive, and whitespace-trimmed searches in `tests/tenantFilters.test.mjs`.

### Implementation for User Story 1

- [X] T004 [US1] Implement a pure tenant name-filter helper using `Tenant.name` as defined in `data-model.md` in `src/tenantFilters.ts`.
- [X] T005 [US1] Add a controlled name-search input styled with existing Tailwind conventions and render filtered tenant rows in `src/Tenants.tsx`, preserving `useTenants()` and existing row actions.

**Checkpoint**: Name search works independently without changing tenant fetching
or the existing table actions.

---

## Phase 4: User Story 3 - Recover from No Matches (Priority: P1)

**Goal**: Explain when active filters return no rows and let users reset them.

**Independent Test**: Enter a search that matches no tenant; verify a clear
no-results message and reset button appear, then reset and verify all rows
return. With no active filters, an empty tenant list must not be presented as a
filtered no-results state.

### Tests for User Story 3

- [X] T006 [US3] Extend `tests/tenantFilters.test.mjs` to cover zero matches for an active name search and an empty unfiltered tenant list.

### Implementation for User Story 3

- [X] T007 [US3] Render the filtered no-results state only when a filter is active and no rows match, and use the existing `Button` to reset the name search in `src/Tenants.tsx`; cover the UI and reset behavior in `tests/tenantsFiltersUi.test.mjs`.

**Checkpoint**: No-match results are distinct from an unfiltered empty list and
users can return to the full tenant list with one action.

---

## Phase 5: User Story 2 - Filter Tenants by Due-Soon Status (Priority: P2)

**Goal**: Add all/almost-due/not-almost-due options and combine status with name
search.

**Independent Test**: Select each due-date status and verify the visible rows
follow the existing due-date rules. Combine status with a name search and verify
each displayed row satisfies both filters.

### Tests for User Story 2

- [X] T008 [US2] Extend `tests/tenantFilters.test.mjs` with all, almost-due, not-almost-due, invalid-date, and combined name/status cases.

### Implementation for User Story 2

- [X] T009 [US2] Extend the pure filter helper to classify `Tenant.move_in_date` using `isAlmostDue()` as defined in `data-model.md`, treating invalid dates as not almost due, in `src/tenantFilters.ts`.
- [X] T010 [US2] Add the due-date status selector and combined filtering to `src/Tenants.tsx`; update the existing reset action to restore status to "All", with control coverage in `tests/tenantsFiltersUi.test.mjs`.

**Checkpoint**: All filter choices work together, invalid dates follow the
specified not-almost-due behavior, and reset clears every filter.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verify the completed feature and preserve the documented browser
validation path.

- [X] T011 [P] Run the manual search, status, no-results, reset, and empty-list scenarios in `specs/001-tenant-search-filters/quickstart.md`.
- [X] T012 [P] Run `npm run lint`, `npm run build`, and `node --test tests/*.test.mjs`; report any failures, distinguishing pre-existing failures from regressions. The existing `widgetColors.test.mjs` test still fails because its mock does not provide `getDueDate`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; enables the constitution-required strict
  compiler option.
- **Foundational (Phase 2)**: Depends on T001; resolves strict-mode diagnostics
  and blocks user-story implementation until the build passes.
- **User Story 1 (Phase 3)**: Depends on Phase 2; establishes the shared filter
  helper and page search integration.
- **User Story 3 (Phase 4)**: Depends on User Story 1; adds empty-state/reset
  behavior to the same helper and page.
- **User Story 2 (Phase 5)**: Depends on User Story 3; extends the same helper
  and page with due-date status and updates reset to clear both filters.
- **Polish (Phase 6)**: Depends on all selected user stories.

### User Story Dependencies

- **US1 (P1)**: Depends on the foundational strict-build work; no other story.
- **US3 (P1)**: Depends on US1's filtered rows and local search state.
- **US2 (P2)**: Depends on US1's filter helper and US3's reset/no-results UI so
  due-date filtering integrates with the existing combined-filter behavior.

### Within Each User Story

- Add or update tests before implementing the behavior they verify.
- Implement the pure filtering behavior before wiring it to the page.
- Keep tenant fetching, query keys, and API behavior unchanged.

## Parallel Opportunities

- No implementation tasks within a story are marked parallel because tests and
  implementations share files or have test-first dependencies.
- After all stories are complete, the manual quickstart validation (T011) and
  automated checks (T012) can be performed independently.
- Different user stories should not be implemented concurrently because they
  modify the same filter helper and tenant page.

## Implementation Strategy

### MVP First (User Story 1)

1. Complete strict TypeScript setup and foundational compiler fixes (T001-T002).
2. Complete name search and its focused tests (T003-T005).
3. Stop and independently validate User Story 1 before proceeding.

### Incremental Delivery

1. Deliver name search as the first working increment.
2. Add no-results messaging and reset as the next increment.
3. Add due-date status filtering and extend reset to both filters.
4. Run all validation scenarios and project checks.

### Format Validation

All task lines use the required unchecked checkbox, sequential task ID, optional
parallel marker, required user-story label for story tasks, and a concrete file
path or validation-document path.
