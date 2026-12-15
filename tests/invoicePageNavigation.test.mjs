import assert from "node:assert/strict";
import test from "node:test";
import { invoicePageNumbers, parseInvoicePage } from "../src/invoicePage.ts";

test("normalizes invalid, duplicate, and unsafe URL page parameters", () => {
  for (const search of ["", "page=0", "page=-1", "page=1.5", "page=2&page=3", "page=9007199254740992"]) {
    assert.equal(parseInvoicePage(new URLSearchParams(search)), 1);
  }
  assert.equal(parseInvoicePage(new URLSearchParams("page=12")), 12);
});

test("page number buttons remain bounded and include first, current and last", () => {
  const pages = invoicePageNumbers(50, 100);
  assert.ok(pages.length <= 9);
  for (const page of [1, 50, 100]) assert.ok(pages.includes(page));
});
