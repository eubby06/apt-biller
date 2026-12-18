import assert from "node:assert/strict";
import test from "node:test";
import { mapInvoiceDtoToModel } from "../src/interfaces/invoice.ts";

test("maps invoice fields into the shared model without losing zero readings", () => {
  const invoice = mapInvoiceDtoToModel({
    id: 1,
    invoice_number: "INV-1",
    tenant_id: 7,
    tenant: { id: 7, name: "Alex" },
    billing_month: "2026-11",
    total: 0,
    prev_date: "2026-10-01",
    prev_reading: 0,
    curr_date: "2026-11-01",
    curr_reading: 12,
    status: "unpaid",
  });
  assert.equal(invoice.invoiceNumber, "INV-1");
  assert.equal(invoice.tenantId, 7);
  assert.equal(invoice.tenant.id, 7);
  assert.equal(invoice.billingMonth, "2026-11");
  assert.equal(invoice.total, 0);
  assert.equal(invoice.prevReading, 0);
  assert.equal(invoice.currReading, 12);
});
