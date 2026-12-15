# Feature Specification: All Invoices

**Feature Branch**: Not created; current branch is `main`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Add an All Invoices page where users can view a paginated list of all invoices across tenants. Each row should display the invoice number, tenant name, billing period, total amount, due date, and payment status. Include pagination controls to navigate between pages (previous, next, and page numbers) with a default of 10 or 15 items per page. Show clear states when invoices are loading, when there are no invoices found, or if fetching fails."

**Revision**: Do not display due dates on the All Invoices page.
Reuse the tenant invoice table and its SMS, Edit, and Delete actions, while
retaining tenant names, total amounts, and pagination.

## Clarifications

### Session 2026-12-15

- Q: In what order should invoices appear when the All Invoices page opens? → A: Preserve the existing invoice source's order.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View invoices across tenants (Priority: P1)

An authenticated user opens All Invoices to review invoices for all tenants in
one place without visiting each tenant separately.

**Why this priority**: A consolidated, readable list is the core value of the
feature.

**Independent Test**: Open the page with invoices for multiple tenants and
verify that their invoice details are displayed together.

**Acceptance Scenarios**:

1. **Given** invoices for multiple tenants exist, **When** the user opens All
   Invoices, **Then** the first page displays up to 10 invoices across tenants.
2. **Given** an invoice is displayed, **When** the user reads its row, **Then**
   it shows the invoice number, tenant name, billing period, total amount, and
   payment status, but no due date.
3. **Given** the user is signed in, **When** they use the application's
   navigation, **Then** they can open All Invoices without first selecting a
   tenant.
4. **Given** invoices are returned in a particular order, **When** the user
   views All Invoices, **Then** the list preserves that order across pages.
5. **Given** an invoice has a tenant and invoice number, **When** the user
   selects SMS or Edit, **Then** the corresponding tenant invoice screen opens.
6. **Given** an invoice is displayed, **When** the user confirms Delete,
   **Then** the invoice is deleted and the All Invoices list refreshes.

---

### User Story 2 - Navigate invoice pages (Priority: P2)

A user moves through the complete invoice list using previous, next, and page
number controls.

**Why this priority**: Pagination keeps a large list manageable while ensuring
all invoices remain accessible.

**Independent Test**: With at least 21 invoices, navigate forward, backward,
and directly to a numbered page; compare the rows shown on each page.

**Acceptance Scenarios**:

1. **Given** 21 invoices exist, **When** the user opens the page, **Then**
   page 1 shows 10 invoices and indicates that it is the current page.
2. **Given** the user is on page 1, **When** they select Next, **Then** page 2
   shows the next 10 invoices; selecting Previous returns to page 1.
3. **Given** three pages exist, **When** the user selects page 3, **Then** the
   remaining invoice is displayed and page 3 is indicated as current.
4. **Given** the user is on the first or last page, **When** they view the
   controls, **Then** Previous or Next respectively cannot navigate beyond the
   available pages.

---

### User Story 3 - Understand list state (Priority: P3)

A user can distinguish a list that is loading from an empty list or a failed
request and can retry a failure.

**Why this priority**: Clear feedback prevents users from mistaking a delay or
failure for an absence of invoices.

**Independent Test**: Separately delay, return no invoices from, and fail an
invoice request; verify the distinct messages and retry behavior.

**Acceptance Scenarios**:

1. **Given** invoices are being retrieved, **When** the user views the page,
   **Then** a loading state is visible until the request completes.
2. **Given** the request succeeds with no invoices, **When** the page finishes
   loading, **Then** it shows a clear no-invoices message.
3. **Given** the request fails, **When** the page finishes loading, **Then**
   it shows a clear error and an option to retry; a successful retry displays
   the results or the empty state as appropriate.

### Edge Cases

- With exactly 10 invoices, there is one page and neither Previous nor Next
  can navigate away.
- With no invoices, pagination does not offer unavailable pages.
- If an invoice has no associated tenant name or another requested value is
  unavailable, its row remains visible and identifies the missing value rather
  than displaying a misleading value.
- If the invoice count shrinks and the selected page no longer exists, the
  user is taken to the last available page, or shown the empty state if no
  invoices remain.
- Navigating between pages must not duplicate or omit invoices while the
  underlying invoice collection remains unchanged.
- A failed page request is not presented as an empty invoice list.
- Actions requiring a missing invoice number or tenant identifier are disabled
  with an explanation; Delete requires an invoice number.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application MUST provide an All Invoices page accessible
  through the existing authenticated navigation without selecting a tenant.
- **FR-002**: The page MUST include invoices across all tenants the current
  user is authorized to view, without filtering by tenant or payment status.
- **FR-003**: Each invoice row MUST display its invoice number, tenant name,
  billing period, total amount, and payment status, with a clear placeholder
  for any unavailable value. The page MUST NOT display due dates.
- **FR-004**: The page MUST show 10 invoices per page by default.
- **FR-005**: The list MUST preserve the existing invoice source's order across
  pages and keep that order consistent while the underlying contents remain
  unchanged, so each invoice appears exactly once.
- **FR-006**: Users MUST be able to navigate using Previous, Next, and page
  number controls, and identify the current page.
- **FR-007**: Previous and Next MUST be unavailable at their respective
  boundaries; page number controls MUST only navigate to existing pages.
- **FR-008**: The page MUST show distinct loading, no-invoices, and failure
  states; failure MUST NOT be described as an empty result.
- **FR-009**: The failure state MUST provide a retry action that requests the
  invoice list again and shows the resulting state.
- **FR-010**: If the current page ceases to exist after a refreshed invoice
  count, the page MUST display the last available page or the empty state.
- **FR-011**: Invoice amounts and billing periods MUST follow the application's
  existing display conventions; payment statuses MUST reflect the underlying
  invoice.
- **FR-012**: Both invoice lists MUST use the same table and SMS, Edit, and
  Delete actions. All Invoices MUST also show previous and current reading
  dates and meter readings.
- **FR-013**: Delete MUST request confirmation and report success or failure;
  the All Invoices page MUST remain on the list after deletion and refresh it.

### Key Entities *(include if feature involves data)*

- **Invoice**: A billing record associated with a tenant, identified by its
  invoice number and containing a billing period, total, and payment status.
- **Tenant**: The person associated with an invoice, represented in the list
  by their name.
- **Invoice page**: A numbered portion of the ordered invoice collection,
  containing up to 10 records.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a review of 21 invoices across at least two tenants, users
  can reach every invoice in three pages without duplicates or omissions.
- **SC-002**: In acceptance tests, 100% of displayed invoices show all five
  requested fields or an explicit placeholder for a missing value.
- **SC-003**: In usability testing, at least 90% of participants can navigate
  from the first page to a specified page and back within 30 seconds.
- **SC-004**: In acceptance tests, loading, empty, and failed requests are
  distinguishable in 100% of their respective scenarios, and retry recovers
  when the next request succeeds.

## Assumptions

- The existing sign-in and authorization rules govern who can access invoice
  information; this feature does not change permissions.
- Ten items per page is the selected default from the requested 10-or-15
  range; changing page size is outside this feature's scope.
- The existing invoice data source provides the records and their associated
  tenant information.
- Creating invoices from All Invoices, searching, filtering, and exporting are
  outside this feature's scope. SMS and Edit use the existing tenant invoice
  screens.
