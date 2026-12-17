import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { widgetColors } from "../src/widgetColors.ts";
import { containsText, findAll } from "./allInvoicesTestUtils.mjs";

function renderWidget(file, props) {
  const source = readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
  const javascript = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const exports = {};
  const navigations = [];
  runInNewContext(javascript, {
    exports,
    require: (name) => {
      if (name === "react/jsx-runtime") return {
        jsx: (type, props) => ({ type, props }),
        jsxs: (type, props) => ({ type, props }),
        Fragment: "fragment",
      };
      if (name === "react-router-dom") return { useNavigate: () => (path) => navigations.push(path) };
      if (name === "./widgetColors") return { widgetColors };
      if (name === "./dueDate") return { getDueDate: () => "November 7" };
      if (name === "./FormatCurrency") return { formatCurrency: (value) => `PHP ${value}` };
      if (name === "./FormatTimestamp") return { __esModule: true, default: "formatted-date" };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  return { page: exports.default(props), navigations };
}

test("paid and unpaid invoice widgets retain their fields, colors and invoice navigation in mobile cards", () => {
  for (const color of ["green", "red"]) {
    const app = renderWidget("InvoiceWidget.tsx", {
      color, title: "Invoices",
      invoices: [{ id: 1, invoice_number: "INV-1", tenant_id: 5, tenant: { name: "Alex" }, total: 2500, curr_date: "2026-11-07" }],
    });
    const wrapper = findAll(app.page, (el) => el.type === "div")[0];
    assert.match(wrapper.props.className, new RegExp(`bg-${color}-500`));
    const table = findAll(app.page, (el) => el.type === "table")[0];
    const header = findAll(table, (el) => el.type === "thead")[0];
    const row = findAll(table, (el) => el.type === "tr")[1];
    const cells = findAll(row, (el) => el.type === "td");
    assert.match(header.props.className, /hidden md:table-header-group/);
    assert.match(row.props.className, /flex flex-col.*md:table-row/);
    assert.match(cells[0].props.className, /font-bold.*md:hidden/);
    assert.match(cells[2].props.className, /hidden md:table-cell/);
    for (const text of ["INV-1", "Alex", "Amount", "PHP 2500", "Due"]) {
      assert.equal(containsText(row, text), true, text);
    }
    assert.equal(findAll(row, (el) => el.type === "formatted-date")[0].props.timestamp, "2026-11-07");
    findAll(row, (el) => el.type === "button")[0].props.onClick();
    assert.deepEqual(app.navigations, ["/tenants/5/invoices/INV-1"]);
  }
});

test("due-soon cards retain due dates and billed or create actions", () => {
  const app = renderWidget("TenantWidget.tsx", {
    color: "orange", title: "Due Soon",
    tenants: [
      { id: 5, name: "Alex", move_in_date: "2020-11-07", is_invoice_created: false },
      { id: 6, name: "Jordan", move_in_date: "2020-11-07", is_invoice_created: true },
    ],
  });
  assert.match(findAll(app.page, (el) => el.type === "div")[0].props.className, /bg-orange-500/);
  const rows = findAll(app.page, (el) => el.type === "tr").slice(1);
  const heading = findAll(rows[0], (el) => el.type === "td")[0];
  assert.match(heading.props.className, /font-bold.*md:font-normal/);
  for (const text of ["Alex", "Due on", "November 7", "Action", "Create Invoice"]) {
    assert.equal(containsText(rows[0], text), true, text);
  }
  assert.equal(containsText(rows[1], "Billed"), true);
  findAll(rows[0], (el) => el.type === "button")[0].props.onClick();
  assert.deepEqual(app.navigations, ["/tenants/5/invoices/create"]);
});
