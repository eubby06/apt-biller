import assert from "node:assert/strict";
import test from "node:test";
import { containsText, findAll, row, setup } from "./allInvoicesTestUtils.mjs";

test("tenant pagination changes pages, preserves search parameters and retains the page after deletion", () => {
  const requests = [];
  const app = setup((page, tenantId) => {
    requests.push({ page, tenantId });
    return { data: { items: [row(page, { tenantId })], currentPage: page, lastPage: 2, total: 11 } };
  }, "page=1&other=keep", 5);
  let page = app.render();
  assert.equal(containsText(page, "INV-1"), true);
  findAll(page, (el) => el.type === "button" && el.props.children === "Next")[0].props.onClick();
  assert.equal(app.state.search.toString(), "page=2&other=keep");
  page = app.render();
  assert.equal(containsText(page, "INV-2"), true);
  findAll(page, (el) => el.type === "button" && el.props.children === "Delete")[0].props.onClick();
  assert.equal(app.state.search.get("page"), "2");
  assert.deepEqual(app.state.deleted, ["INV-2"]);
  assert.deepEqual(requests, [{ page: 1, tenantId: 5 }, { page: 2, tenantId: 5 }]);
});

test("tenant list recovers out-of-range pages and distinguishes empty and failed requests", () => {
  const outOfRange = setup((page) => ({
    data: { items: [], currentPage: page, lastPage: 1, total: 1 },
  }), "page=2", 5);
  outOfRange.render();
  assert.equal(outOfRange.state.search.get("page"), "1");
  assert.equal(outOfRange.state.replacements.at(-1), true);

  const empty = setup(() => ({ data: { items: [], currentPage: 1, lastPage: 1, total: 0 } }), "page=1", 5);
  assert.equal(containsText(empty.render(), "No invoices found."), true);
  const failed = setup(() => ({ isError: true, refetch: () => {} }), "page=1", 5);
  assert.equal(containsText(failed.render(), "Unable to load invoices."), true);
});
