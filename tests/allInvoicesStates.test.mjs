import assert from "node:assert/strict";
import test from "node:test";
import { containsText, findAll, row, setup } from "./allInvoicesTestUtils.mjs";

test("distinguishes loading, empty and error states and supports retry", () => {
  let query = { isLoading: true };
  let retries = 0;
  const app = setup(() => query);
  assert.equal(containsText(app.render(), "Loading invoices"), true);
  query = { data: { data: [], currentPage: 1, lastPage: 1, total: 0 } };
  assert.equal(containsText(app.render(), "No invoices found"), true);
  query = { isError: true, refetch: () => { retries++; } };
  const view = app.render();
  assert.equal(containsText(view, "Unable to load invoices"), true);
  assert.equal(containsText(view, "No invoices found"), false);
  findAll(view, (el) => el.type === "button" && containsText(el.props.children, "Retry"))[0].props.onClick();
  assert.equal(retries, 1);
  query = { data: { data: [row(1)], currentPage: 1, lastPage: 1, total: 1 } };
  assert.equal(containsText(app.render(), "INV-1"), true);
});

test("does not display rows from another page while the selected page loads", () => {
  const app = setup(() => ({
    data: { data: [row(1)], currentPage: 1, lastPage: 2, total: 11 },
  }), "page=2");
  const view = app.render();
  assert.equal(containsText(view, "Loading invoices"), true);
  assert.equal(containsText(view, "INV-1"), false);
});

test("does not normalize the requested page using placeholder metadata", () => {
  const app = setup(() => ({
    data: { data: [row(1)], currentPage: 1, lastPage: 1, total: 1 },
    isPlaceholderData: true,
  }), "page=2");
  assert.equal(containsText(app.render(), "Loading invoices"), true);
  assert.equal(app.state.search.get("page"), "2");
});
