# Data Model: All Invoices

## InvoiceDTO

The external record uses the existing invoice names. Values are parsed from
untrusted JSON; do not assume the declared frontend `Invoice` type validates
the response.

| Field | Contract |
|-------|----------|
| `InvoiceDTO.id` | Stable identifier for a row; must be present and usable as a unique key. |
| `InvoiceDTO.invoice_number` | Invoice number as a nonempty string, or unavailable. |
| `InvoiceDTO.billing_month` | Billing period as a nonempty string, or unavailable. |
| `InvoiceDTO.total` | Finite number or finite numeric string, or unavailable. Zero is a valid amount. |
| `InvoiceDTO.status` | Nonempty payment status string, or unavailable; preserve the service value. |
| `InvoiceDTO.tenant` | Object with a nonempty `name`, or null/missing/unavailable. |
| `InvoiceDTO.tenant_id` | Positive tenant identifier, or unavailable; a tenant object's identifier can be used when present. |
| `InvoiceDTO.prev_date`, `InvoiceDTO.curr_date` | Previous and current reading dates, or unavailable. |
| `InvoiceDTO.prev_reading`, `InvoiceDTO.curr_reading` | Finite number or finite numeric string, or unavailable. |

Unavailable or malformed display values map to a placeholder, not a fabricated
value; an invalid row identifier fails explicitly.
Whether numeric strings or missing fields occur in the live API must be
confirmed during contract verification. Other invoice attributes are not
required by this screen.

## Invoice

| Field | Contract |
|-------|----------|
| `Invoice.id` | Stable unique key from `InvoiceDTO.id`. |
| `Invoice.invoiceNumber` | Invoice number; unavailable values display a placeholder. |
| `Invoice.tenant.name` | Tenant name; unavailable values display a placeholder. |
| `Invoice.billingMonth` | Billing period; unavailable values display a placeholder. |
| `Invoice.total` | Amount displayed using the existing currency helper; zero is valid. |
| `Invoice.status` | Payment status; unavailable values display a placeholder. |
| `Invoice.tenantId` | Tenant identifier used for SMS and Edit navigation. |
| `Invoice.prevDate`, `Invoice.currDate` | Reading dates; unavailable values display a placeholder. |
| `Invoice.prevReading`, `Invoice.currReading` | Readings; unavailable values display a placeholder. |

No due-date column is shown. Delete uses the existing invoice mutation;
SMS and Edit navigate to the corresponding tenant invoice screens.

## PaginatedInvoices

| Field | Contract |
|-------|----------|
| `PaginatedInvoices.data` | Ordered list of mapped invoices. |
| `PaginatedInvoices.currentPage` | Positive integer reported by the service for the requested page. |
| `PaginatedInvoices.lastPage` | Positive integer, including 1 for an empty collection. |
| `PaginatedInvoices.total` | Nonnegative integer total across all pages. |

Reject invalid/missing pagination metadata rather than presenting success-shaped
empty results. An out-of-range request can return an empty page
with `current_page` greater than `last_page`; use `last_page` to recover.

## Page selection state

`page` is a single positive base-10 integer in the URL. Missing, duplicate,
non-integer, zero, negative, or unsafe-integer values normalize to page 1 using
history replacement. A valid requested page above the returned last page
normalizes to the last page with replacement and triggers that page's query.
When the total is zero, normalize to page 1 and show the empty state.

States: loading a selected page → success, empty, or error; an error permits
retry. Page navigation and browser history update the selected page and start
the corresponding query. Never display rows from a different page as if they
belonged to the selected page.
