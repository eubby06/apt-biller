# Feature Specification: Tenant Search and Due-Date Filters

**Feature Branch**: `001-tenant-search-filters`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "Add a search and status filter bar to the existing tenants table so tenants can filter rows by name. Show a clear empty state when no results match and a button to reset filters." Clarification: filters are limited to name and due date; due-date options are all, almost due, and not almost due.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find Tenants by Name (Priority: P1)

As a user viewing the tenants table, I want to search tenant names so that I can
quickly find specific tenants.

**Why this priority**: Finding a tenant by name is the core requested task and
provides value on its own.

**Independent Test**: Enter a tenant name or part of a name and confirm only
tenant rows whose names match remain visible.

**Acceptance Scenarios**:

1. **Given** a table containing tenants with different names, **When** the user
   enters a name fragment, **Then** only tenants whose names contain that
   fragment are shown.
2. **Given** a name search with different letter casing than a tenant's name,
   **When** the user searches, **Then** matching is not affected by letter case.
3. **Given** a name search containing leading or trailing spaces, **When** the
   user searches, **Then** those spaces do not prevent otherwise matching names
   from appearing.

---

### User Story 2 - Filter Tenants by Due-Soon Status (Priority: P2)

As a user viewing the tenants table, I want to filter tenants by whether their
due date is almost due so that I can focus on the relevant tenants.

**Why this priority**: The due-date status complements name search while
reusing the due-date distinction already shown in the tenant list.

**Independent Test**: Select each due-soon status and confirm the visible rows
contain only tenants in that status, or all tenants when no status restriction
is selected.

**Acceptance Scenarios**:

1. **Given** tenants with due dates in different statuses, **When** the user
   selects "Almost due", **Then** only tenants considered almost due by the
   existing tenant-list due-date rules are shown.
2. **Given** tenants with due dates in different statuses, **When** the user
   selects "Not almost due", **Then** only tenants not considered almost due
   are shown.
3. **Given** a due-date status filter, **When** the user selects "All", **Then**
   the due-date status restriction is removed.
4. **Given** both a name search and a due-date status filter, **When** both are
   active, **Then** only tenants matching both filters are shown.

---

### User Story 3 - Recover from No Matches (Priority: P1)

As a user whose active filters return no tenants, I want a clear explanation
and a way to reset the filters so that I can return to the full tenant list.

**Why this priority**: Users must be able to understand and recover from an
empty filtered result rather than mistake it for a loading or data error.

**Independent Test**: Enter a search that matches no tenant, confirm a
no-results message and reset button appear, then activate reset and confirm all
tenant rows return.

**Acceptance Scenarios**:

1. **Given** active filters that match no tenants, **When** the table updates,
   **Then** a clear no-results message and a reset-filters button are shown
   instead of tenant rows.
2. **Given** the no-results state, **When** the user activates the reset
   button, **Then** the name search is cleared, the due-date filter returns to
   "All", and all available tenant rows are shown.
3. **Given** active filters that match one or more tenants, **When** results
   are displayed, **Then** the no-results message is not shown.

---

### Edge Cases

- An empty or whitespace-only name search matches all names permitted by the
  due-date filter.
- Name matching is case-insensitive and ignores leading and trailing spaces in
  the search text.
- Tenants with an invalid due date are treated as not almost due, consistent
  with the existing due-date display behavior.
- A tenant list with no records is distinct from a filtered no-results state;
  the reset action is presented when active filters caused the no-results
  state.
- If only one of the filters causes the combined result to be empty, resetting
  clears both filters and restores the unfiltered list.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The tenants table MUST provide a text search that filters rows by
  tenant name.
- **FR-002**: Name matching MUST be case-insensitive, ignore leading and
  trailing spaces in the search text, and match a tenant when its name contains
  the remaining search text.
- **FR-003**: The filter bar MUST provide due-date status choices for "All",
  "Almost due", and "Not almost due".
- **FR-004**: Due-date status MUST be determined using the same rules as the
  existing tenant-list due-date indicator.
- **FR-005**: When both filters have values, the table MUST show only tenants
  matching both the name search and due-date status.
- **FR-006**: When active filters produce no rows, the table MUST show a clear
  no-results state and a button that resets all filters.
- **FR-007**: Activating the reset button MUST clear the name search, set due
  date status to "All", and restore all available tenant rows.
- **FR-008**: The no-results state MUST NOT be shown merely because there are no
  tenant records when no filters are active.

### Key Entities *(include if feature involves data)*

- **Tenant**: A tenant row with a name and due date, used to determine whether
  it matches the name search and selected due-date status.
- **Tenant filter state**: The user's current name search and due-date status
  selection, combined to determine which tenant rows are visible.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For every tested name search, 100% of visible tenant rows contain
  the trimmed search text without regard to letter case, and no nonmatching row
  is visible.
- **SC-002**: For each due-date status choice, 100% of visible rows satisfy the
  selected status according to the existing tenant-list due-date rules.
- **SC-003**: When both filters are active, every visible tenant satisfies both
  selected criteria.
- **SC-004**: When active filters match no tenants, users see a no-results
  message and can restore the full available list with one reset action.

## Assumptions

- The status filter means due-soon status, with "All", "Almost due", and "Not
  almost due" options; no separate tenant status field is introduced.
- Due-soon classification follows the existing tenants table behavior.
- Search and due-date status are combined, and the reset button clears both.
- Filtering applies to the tenant records already displayed in the table; this
  feature does not change tenant creation, editing, or the underlying records.
- The existing no-records, loading, and error handling remain distinct from the
  filtered no-results state.
