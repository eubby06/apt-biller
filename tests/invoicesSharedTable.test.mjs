import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import * as invoicePage from "../src/invoicePage.ts";
import { containsText, findAll, row, setup } from "./allInvoicesTestUtils.mjs";

test("tenant invoices use the shared table and request the selected tenant page", () => {
  const source = readFileSync(new URL("../src/Invoices.tsx", import.meta.url), "utf8");
  const javascript = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const exports = {};
  const InvoiceTable = () => null;
  const InvoicePagination = () => null;
  const invoice = {
    invoice_number: "INV-1", tenant_id: 5, billing_month: "November",
    prev_date: "2026-10-01", prev_reading: 10,
    curr_date: "2026-11-01", curr_reading: 20, status: "pending", total: 1234.5,
  };
  let request;
  runInNewContext(javascript, {
    exports,
    require: (name) => {
      if (name === "react/jsx-runtime") return {
        jsx: (type, props) => ({ type, props }),
        jsxs: (type, props) => ({ type, props }),
        Fragment: "fragment",
      };
      if (name === "react-router-dom") return {
        useParams: () => ({ tenantId: "5" }),
        useNavigate: () => () => {},
        useSearchParams: () => [new URLSearchParams("page=2")],
      };
      if (name === "./useInvoices") return { useTenantInvoicePage: (tenantId, page) => {
        request = { tenantId, page };
        return { data: { items: [invoicePage.mapInvoiceRow({ ...invoice, id: 1 })], currentPage: 2, lastPage: 2, total: 11 } };
      } };
      if (name === "./invoicePage.ts") return invoicePage;
      if (name === "./InvoiceTable") return { __esModule: true, default: InvoiceTable };
      if (name === "./InvoicePagination") return { __esModule: true, default: InvoicePagination };
      if (name === "./useInvoicePagination") return { useInvoicePagination: () => ({ navigate: () => {} }) };
      if (name === "./Button") return () => null;
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  const table = findAll(exports.default(), (el) => el.type === InvoiceTable)[0];
  assert.equal(table.props.mobileCards, true);
  assert.notEqual(table.props.showTenantDetails, true);
  assert.equal(table.props.invoices.data[0].tenantId, 5);
  assert.equal(table.props.invoices.data[0].previousReading, 10);
  assert.equal(table.props.invoices.data[0].totalAmount, 1234.5);
  assert.equal(table.props.invoices.currentPage, 2);
  assert.deepEqual(request, { tenantId: 5, page: 2 });
  const pagination = findAll(exports.default(), (el) => el.type === InvoicePagination)[0];
  assert.equal(pagination.props.invoices.currentPage, 2);
  assert.equal(pagination.props.invoices.lastPage, 2);
});

test("tenant invoice cards show the tenant heading only on mobile", () => {
  const app = setup(() => ({ data: {
    items: [row(1, { tenantName: "Alex" })], currentPage: 1, lastPage: 1, total: 1,
  } }), "page=1", 5);
  const page = app.render();
  const table = findAll(page, (el) => el.type === "table")[0];
  const invoice = findAll(table, (el) => el.type === "tr")[1];
  const tenantCell = findAll(invoice, (el) => el.type === "td" && containsText(el, "Alex"))[0];
  assert.match(tenantCell.props.className, /bg-slate-800.*text-white.*md:hidden/);
  assert.equal(containsText(invoice, "Billing Month"), true);
  assert.equal(containsText(invoice, "Total Amount"), true);
  assert.equal(containsText(invoice, "Status"), true);
  assert.equal(findAll(invoice, (el) => el.type === "button" && el.props.children === "Edit").length, 1);
});

test("the tenant invoice table displays formatted totals including zero and unavailable values", () => {
  const source = readFileSync(new URL("../src/InvoiceTable.tsx", import.meta.url), "utf8");
  const javascript = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const exports = {};
  runInNewContext(javascript, {
    exports,
    require: (name) => {
      if (name === "react/jsx-runtime") return {
        jsx: (type, props) => typeof type === "function" ? type(props) : { type, props },
        jsxs: (type, props) => typeof type === "function" ? type(props) : { type, props },
      };
      if (name === "react-router-dom") return { useNavigate: () => () => {} };
      if (name === "./useInvoices") return { useInvoicesRemove: () => ({}) };
      if (name === "./FormatCurrency") return { formatCurrency: (value) => `PHP ${value}` };
      if (name === "./invoicePage.ts") return invoicePage;
      if (name === "./FormatTimestamp") return { __esModule: true, default: () => null };
      if (name === "sonner") return { toast: {} };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  const invoices = [1234.5, 0, null].map((total, index) =>
    invoicePage.mapInvoiceRow({ id: index + 1, invoice_number: `INV-${index}`, total }),
  );
  const table = exports.default({ invoices: { data: invoices, currentPage: 1, lastPage: 1, total: 3 } });
  assert.equal(containsText(table, "Total Amount"), true);
  const rows = findAll(table, (el) => el.type === "tr").slice(1);
  assert.equal(containsText(rows[0], "PHP 1234.5"), true);
  assert.equal(containsText(rows[1], "PHP 0"), true);
  assert.equal(containsText(findAll(rows[2], (el) => el.type === "td")[2], "Not available"), true);
});
