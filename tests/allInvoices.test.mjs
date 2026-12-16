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

test("uses labelled stacked rows on mobile and the table layout on desktop", () => {
  const app = setup(() => ({ data: {
    items: [row(3, { totalAmount: 1250, previousReading: 0 })],
    currentPage: 1, lastPage: 1, total: 1,
  } }));
  const page = app.render();
  const table = findAll(page, (el) => el.type === "table")[0];
  const header = findAll(table, (el) => el.type === "thead")[0];
  const invoice = findAll(table, (el) => el.type === "tr")[1];
  assert.match(table.props.className, /\bblock\b.*md:table/);
  assert.match(header.props.className, /\bhidden\b.*md:table-header-group/);
  assert.match(invoice.props.className, /\bblock\b.*md:table-row/);
  const cells = findAll(invoice, (el) => el.type === "td");
  for (const index of [0, 4, 5, 6, 7]) {
    assert.match(cells[index].props.className, /^hidden .*md:table-cell/);
  }
  for (const [index, label, value] of [[1, "Tenant", "Alex"], [2, "Billing Month", "November"], [3, "Total Amount", "PHP 1250"], [8, "Status", "pending"]]) {
    assert.match(cells[index].props.className, /^flex /);
    assert.equal(containsText(cells[index], label), true, label);
    assert.equal(containsText(cells[index], value), true, value);
  }
  const tenantName = findAll(cells[1], (el) => el.type === "span" && el.props.children === "Alex")[0];
  assert.match(tenantName.props.className, /text-base font-bold/);
  assert.match(cells[1].props.className, /bg-slate-800.*text-white.*md:bg-transparent/);
  assert.match(cells[2].props.className, /\bpy-0\.5\b/);
  for (const label of ["SMS", "Edit", "Delete"]) {
    assert.equal(findAll(invoice, (el) => el.type === "button" && el.props.children === label).length, 1);
  }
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
