import assert from "node:assert/strict";
import test from "node:test";
import { mapInvoicePage } from "../src/invoicePage.ts";

const row = (id, overrides = {}) => ({
  id,
  invoice_number: `INV-${id}`,
  billing_month: "November",
  total: "0.00",
  status: "pending",
  tenant: { name: "Alex" },
  ...overrides,
});
const page = (data, meta = {}) => ({
  data,
  meta: { current_page: 1, per_page: 10, last_page: 1, total: data.length, ...meta },
});

test("maps invoice rows in source order and preserves zero and missing fields", () => {
  const result = mapInvoicePage(page([row(2), row(1, {
    invoice_number: null, billing_month: "", total: null, status: null, tenant: null,
  })]), 1);
  assert.deepEqual(result.items.map((item) => item.id), [2, 1]);
  assert.equal(result.items[0].totalAmount, 0);
  assert.equal(result.items[0].tenantName, "Alex");
  assert.equal(result.items[1].invoiceNumber, null);
  assert.equal(result.items[1].billingPeriod, null);
  assert.equal(result.items[1].totalAmount, null);
  assert.equal(result.items[1].tenantName, null);
  assert.equal(result.items[1].paymentStatus, null);
});

test("maps tenant identity and meter readings for shared invoice actions and table", () => {
  const result = mapInvoicePage(page([row(1, {
    tenant_id: 7,
    prev_date: "2026-10-01",
    prev_reading: "12",
    curr_date: "2026-11-01",
    curr_reading: 0,
  })]), 1);
  assert.equal(result.items[0].tenantId, 7);
  assert.equal(result.items[0].previousDate, "2026-10-01");
  assert.equal(result.items[0].previousReading, 12);
  assert.equal(result.items[0].currentDate, "2026-11-01");
  assert.equal(result.items[0].currentReading, 0);
});

test("rejects malformed paginator metadata and duplicate or missing IDs", () => {
  for (const input of [
    { data: [] },
    page([row(1)], { current_page: 0 }),
    page([row(1)], { per_page: 15 }),
    page([row(1)], { total: -1 }),
    page([row(1), row(1)]),
    page([row(null)]),
  ]) {
    assert.throws(() => mapInvoicePage(input, 1));
  }
});

test("supports an out-of-range page so the UI can recover", () => {
  const result = mapInvoicePage(page([], {
    current_page: 4, last_page: 2, total: 15,
  }), 4);
  assert.equal(result.lastPage, 2);
  assert.deepEqual(result.items, []);
});
