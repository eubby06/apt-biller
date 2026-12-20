import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { mapInvoiceDtoToModel } from "../src/interfaces/invoice.ts";
import { containsText, findAll, row } from "./allInvoicesTestUtils.mjs";

function render(invoices) {
  const source = readFileSync(new URL("../src/InvoiceTable.tsx", import.meta.url), "utf8");
  const javascript = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const exports = {};
  const navigations = [];
  runInNewContext(javascript, {
    exports,
    require: (name) => {
      if (name === "react/jsx-runtime") return {
        jsx: (type, props) => typeof type === "function" ? type(props) : { type, props },
        jsxs: (type, props) => typeof type === "function" ? type(props) : { type, props },
      };
      if (name === "react-router-dom") return { useNavigate: () => (path) => navigations.push(path) };
      if (name === "./useInvoices") return { useInvoicesRemove: () => ({}) };
      if (name === "./FormatCurrency") return { formatCurrency: (value) => `PHP ${value}` };
      if (name === "./FormatTimestamp") return { __esModule: true, default: ({ timestamp }) => ({ type: "span", props: { children: timestamp } }) };
      if (name === "sonner") return { toast: {} };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  return { page: exports.default({ invoices, showTenantDetails: true }), navigations };
}

test("renders a PaginatedInvoices model with the actual total and working actions", () => {
  const invoice = mapInvoiceDtoToModel({
    id: 7, invoice_number: "INV-7", tenant_id: 3, tenant: { name: "Alex" },
    billing_month: "2026-11", total: 2500, status: "unpaid",
    prev_date: "2026-10-01", prev_reading: 0,
    curr_date: "2026-11-01", curr_reading: 15,
  });
  const app = render({ data: [invoice], currentPage: 2, lastPage: 3, total: 21 });
  for (const value of ["Alex", "INV-7", "2026-11", "PHP 2500", "0", "15", "unpaid"]) {
    assert.equal(containsText(app.page, value), true, value);
  }
  findAll(app.page, (el) => el.type === "button" && el.props.children === "Edit")[0].props.onClick();
  assert.deepEqual(app.navigations, ["/tenants/3/invoices/INV-7/edit"]);
});

test("renders zero and unavailable fields with the shared invoice model", () => {
  const app = render({ data: [row(1, { total: 0 }), row(2, { total: null, invoiceNumber: null, tenantId: null })], currentPage: 1, lastPage: 1, total: 2 });
  assert.equal(containsText(app.page, "PHP 0"), true);
  assert.equal(containsText(app.page, "Alex"), true);
  assert.equal(containsText(app.page, "Not available"), true);
  const buttons = findAll(app.page, (el) => el.type === "button" && el.props.children === "SMS");
  assert.equal(buttons[1].props.disabled, true);
});

test("uses the invoice status for row background colors", () => {
  const app = render({ data: [row(1, { status: "paid" }), row(2, { status: "unpaid" })], currentPage: 1, lastPage: 1, total: 2 });
  const rows = findAll(app.page, (el) => el.type === "tr").slice(1);
  assert.match(rows[0].props.className, /bg-green-50/);
  assert.match(rows[1].props.className, /bg-red-50/);
});

test("sums only shown invoice amounts including numeric strings and zero", () => {
  const invoices = {
    data: [row(1, { total: 1250.25 }), row(2, { total: "49.75" }), row(3, { total: 0 })],
    currentPage: 1, lastPage: 2, total: 15,
  };
  let caption = findAll(render(invoices).page, (el) => el.type === "caption")[0];
  assert.equal(containsText(caption, "Total for shown invoices:"), true);
  assert.equal(containsText(caption, "PHP 1300"), true);
  caption = findAll(render({ ...invoices, data: [row(4, { total: 5 })], currentPage: 2 }).page, (el) => el.type === "caption")[0];
  assert.equal(containsText(caption, "PHP 5"), true);
});

test("does not present an incomplete sum as a total", () => {
  const app = render({
    data: [row(1, { total: 10 }), row(2, { total: null })],
    currentPage: 1, lastPage: 1, total: 2,
  });
  const caption = findAll(app.page, (el) => el.type === "caption")[0];
  assert.equal(containsText(caption, "Not available"), true);
  assert.equal(containsText(caption, "PHP 10"), false);
});

test("sums electricity and water for the shown page separately", () => {
  const invoices = {
    data: [
      row(1, { total: 1000, electricityAmount: 125.25, waterAmount: 45 }),
      row(2, { total: 500, electricityAmount: "74.75", waterAmount: 0 }),
    ],
    currentPage: 1, lastPage: 2, total: 15,
  };
  const cards = (data) => findAll(render(data).page, (el) => el.type === "span" && el.props.className?.includes("inline-flex flex-col"));
  let totals = cards(invoices);
  assert.equal(containsText(totals[0], "PHP 1500"), true);
  assert.equal(containsText(totals[1], "Electricity:"), true);
  assert.equal(containsText(totals[1], "PHP 200"), true);
  assert.equal(containsText(totals[2], "Water:"), true);
  assert.equal(containsText(totals[2], "PHP 45"), true);

  totals = cards({ ...invoices, data: [row(3, { total: 10, electricityAmount: 0, waterAmount: 7 })], currentPage: 2 });
  assert.equal(containsText(totals[1], "PHP 0"), true);
  assert.equal(containsText(totals[2], "PHP 7"), true);
});

test("unavailable utility amounts do not affect other totals", () => {
  const app = render({
    data: [row(1, { total: 100, electricityAmount: null, waterAmount: 12 })],
    currentPage: 1, lastPage: 1, total: 1,
  });
  const cards = findAll(app.page, (el) => el.type === "span" && el.props.className?.includes("inline-flex flex-col"));
  assert.equal(containsText(cards[0], "PHP 100"), true);
  assert.equal(containsText(cards[1], "Not available"), true);
  assert.equal(containsText(cards[2], "PHP 12"), true);
});
