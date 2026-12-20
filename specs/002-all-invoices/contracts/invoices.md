# Invoice Listing Contract

This is the **required integration contract**, not a claim that the external
Laravel service has already been verified. Confirm it against a representative
response and backend behavior before implementation is considered complete.

## Request

`GET /api/invoices?page=2&per_page=10`

- Use the existing authenticated Axios client and its configured base URL.
- `page` is a positive integer; `per_page` requests 10 results.
- The All Invoices view may send `status` and `billing_month`; the
  tenant-specific view also sends `tenant_id`. `billing_month` is `YYYY-MM`
  and is omitted when cleared. Filters must be applied before pagination.
- The backend must keep its existing invoice ordering stable for an unchanged
  collection, and must enforce existing authorization.

## Successful response

The response contains invoice records in `data`, pagination metadata in
`meta`, and pagination URLs in `links`. This example illustrates a
tenant-filtered request using a 15-item page; the All Invoices page instead
requests 10 items without a tenant filter:

```json
{
  "success": true,
  "data": [
    {
      "id": 101,
      "invoice_number": "INV-101",
      "tenant_id": 3,
      "billing_month": "2026-11",
      "total": 6500,
      "prev_date": "2026-10-01",
      "prev_reading": 100,
      "curr_date": "2026-11-01",
      "curr_reading": 150,
      "status": "pending",
      "tenant": { "name": "Example tenant" }
    }
  ],
  "meta": {
    "current_page": 1,
    "per_page": 15,
    "total": 1,
    "last_page": 1
  },
  "links": {
    "first": "http://127.0.0.1:8000/api/invoices?tenant_id=3&page=1",
    "last": "http://127.0.0.1:8000/api/invoices?tenant_id=3&page=1",
    "prev": null,
    "next": null
  }
}
```

The sample is illustrative. Constraints and missing-value handling are defined
in [data-model.md](../data-model.md). A successful empty collection has an
empty `data` array, `meta.total: 0`, and `meta.last_page: 1`. An out-of-range
page must still return reliable pagination metadata so the client can recover.

Invoice creation and updates send `billing_month` as `YYYY-MM`. Backend support
for filtering the listing by that parameter has not yet been verified.

Do not reinterpret an unpaginated array or missing metadata as an empty page.
Transport, authorization, malformed response, and server failures surface as
errors with retry. If the actual service differs from this response, does not
support the request parameters, or does not include tenant names, coordinate
and document the integration change rather than guessing a response or
dropping invoices.

## Existing consumers

Tenant-specific and status-specific invoice views currently read
`response.data.data` as an array. Any backend change must retain those
consumers' behavior, including complete results where currently expected.
The tenant invoice list requests the same paginated response as All Invoices,
with `tenant_id` added to the request. The invoice form still uses the
unpaginated tenant query. Verify all flows alongside the new listing.

## Verification result: 2026-12-15

Read-only requests to the configured authenticated service returned HTTP 200
with top-level `success` and `data` fields, but no pagination metadata.
Requests for pages 1 and 2 with `per_page=10` returned the same
invoice IDs, even though the collection contained fewer than 10 items.
Tenant- and status-filtered responses also had array-valued `data`; their full
filter behavior was not verified. These observations used the configured
service, not a confirmed test dataset.

**Blocked pending re-verification**: That response did not satisfy this
contract. Recheck the revised response, pagination behavior, and existing
consumers with authorized test data before implementation proceeds.

The revised nested `meta` and `links` fields were not present when the
configured MCP service was rechecked. The frontend is configured for a local
API; an unauthenticated request to the example local service returned HTTP
500, so its authenticated response and pagination behavior remain unverified.
