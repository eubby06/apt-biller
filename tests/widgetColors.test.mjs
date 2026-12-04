import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { widgetColors } from "../src/widgetColors.ts";

const require = createRequire(import.meta.url);

function renderWidget(file, props) {
  const source = readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
  const javascript = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const exports = {};
  runInNewContext(javascript, {
    exports,
    require: (name) => {
      if (name === "./widgetColors") return { widgetColors };
      if (name === "react-router-dom") return { useNavigate: () => () => {} };
      if (name === "./dueDate") return { formatMonthDay: () => "" };
      if (name === "./FormatCurrency") return { formatCurrency: () => "" };
      if (name === "./FormatTimestamp") return () => null;
      return require(name);
    },
  });
  return exports.default(props).props.children;
}

test("widgets use complete background, border and text classes for all dashboard colors", () => {
  for (const [file, items] of [
    ["TenantWidget.tsx", { tenants: [{ id: 1 }] }],
    ["InvoiceWidget.tsx", { invoices: [{ id: 1 }] }],
  ]) {
    for (const color of ["green", "orange", "red"]) {
      const wrapper = renderWidget(file, { ...items, color, title: "Test" });
      const [heading, table] = wrapper.props.children;
      assert.ok(wrapper.props.className.split(" ").includes(`bg-${color}-500`));
      assert.ok(heading.props.className.split(" ").includes(`border-${color}-200`));
      assert.ok(table.props.className.split(" ").includes(`text-${color}-200`));
    }
  }
});
