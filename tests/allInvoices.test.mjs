import assert from "node:assert/strict";
import test from "node:test";
import { containsText, findAll, row, setup } from "./allInvoicesTestUtils.mjs";

test("shows invoice fields across tenants in source order without due dates", () => {
  const invoices = [row(2), row(1, { tenantName: "Jordan", invoiceNumber: null })];
  const app = setup(() => ({ data: { items: invoices, currentPage: 1, lastPage: 1, total: 2 } }));
  const page = app.render();
  for (const value of ["Alex", "Jordan", "INV-2", "November", "PHP 0", "pending", "Not available"]) {
    assert.equal(containsText(page, value), true, value);
  }
  assert.equal(containsText(page, "Due"), false);
  for (const column of ["Prev Date", "Prev Reading", "Curr Date", "Curr Reading", "SMS", "Edit", "Delete"]) {
    assert.equal(containsText(page, column), true, column);
  }
  assert.ok(JSON.stringify(page).indexOf("INV-2") < JSON.stringify(page).indexOf("Jordan"));
});

test("invoice actions use the row's tenant and keep the all-invoices page after deletion", () => {
  const app = setup(() => ({ data: { items: [row(3, { tenantId: 9 })], currentPage: 2, lastPage: 2, total: 11 } }), "page=2");
  const page = app.render();
  const action = (label) => findAll(page, (el) => el.type === "button" && el.props.children === label)[0];
  action("SMS").props.onClick();
  action("Edit").props.onClick();
  app.state.confirm = false;
  action("Delete").props.onClick();
  assert.equal(app.state.deleted.length, 0);
  app.state.confirm = true;
  action("Delete").props.onClick();
  assert.deepEqual(app.state.navigations, ["/tenants/9/invoices/INV-3", "/tenants/9/invoices/INV-3/edit"]);
  assert.deepEqual(app.state.deleted, ["INV-3"]);
  assert.equal(app.state.search.get("page"), "2");
});

test("disables actions that require unavailable invoice or tenant identity", () => {
  const app = setup(() => ({ data: { items: [row(1, { tenantId: null })], currentPage: 1, lastPage: 1, total: 1 } }));
  const page = app.render();
  const action = (label) => findAll(page, (el) => el.type === "button" && el.props.children === label)[0];
  assert.equal(action("SMS").props.disabled, true);
  assert.equal(action("Edit").props.disabled, true);
  assert.equal(action("Delete").props.disabled, false);
  assert.equal(containsText(page, "Invoice number or tenant is unavailable"), true);
});

test("reports a failed deletion without leaving the invoice list", () => {
  const app = setup(() => ({ data: { items: [row(3)], currentPage: 1, lastPage: 1, total: 1 } }));
  app.state.failDelete = true;
  const page = app.render();
  findAll(page, (el) => el.type === "button" && el.props.children === "Delete")[0].props.onClick();
  assert.deepEqual(app.state.messages, ["Failed to delete this invoice."]);
  assert.equal(app.state.navigations.length, 0);
});
