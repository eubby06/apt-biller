import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { mapInvoiceDtoToModel } from "../src/interfaces/invoice.ts";
import * as invoicePage from "../src/invoicePage.ts";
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
      if (name === "./invoicePage.ts") return invoicePage;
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

test("retains support for the tenant page's validated rows", () => {
  const app = render({ data: [row(1, { totalAmount: 0 })], currentPage: 1, lastPage: 1, total: 1 });
  assert.equal(containsText(app.page, "PHP 0"), true);
  assert.equal(containsText(app.page, "Alex"), true);
});
