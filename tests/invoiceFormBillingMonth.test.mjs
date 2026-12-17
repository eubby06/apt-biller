import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/InvoiceForm.tsx", import.meta.url), "utf8");
const javascript = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
}).outputText;

function setup(initialData) {
  const states = [];
  let stateIndex = 0;
  const submitted = [];
  const exports = {};
  runInNewContext(javascript, {
    exports,
    require: (name) => {
      if (name === "react") return {
        useState: (initial) => {
          const index = stateIndex++;
          if (!(index in states)) states[index] = initial;
          return [states[index], (value) => { states[index] = value; }];
        },
      };
      if (name === "react/jsx-runtime") return {
        jsx: (type, props) => ({ type, props }),
        jsxs: (type, props) => ({ type, props }),
        Fragment: "fragment",
      };
      if (name === "react-router-dom") return {
        useParams: () => ({ tenantId: "5" }),
        useNavigate: () => () => {},
      };
      if (name === "./useTenants") return { useTenants: () => ({ data: [] }) };
      if (name === "./useInvoices") return { useInvoicesByTenantId: () => ({ data: [] }) };
      if (name === "./Button") return () => null;
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  return {
    submitted,
    render: () => {
      stateIndex = 0;
      return exports.default({ initialData, onSubmit: (data) => submitted.push(data), isSubmitting: false });
    },
  };
}

function find(element, predicate) {
  if (!element || typeof element !== "object") return undefined;
  if (Array.isArray(element)) {
    for (const child of element) {
      const match = find(child, predicate);
      if (match) return match;
    }
    return undefined;
  }
  if (predicate(element)) return element;
  return find(element.props?.children, predicate);
}

function submit(page) {
  find(page, (el) => el.type === "form").props.onSubmit({ preventDefault() {} });
}

test("create and edit submit the selected year and month in YYYY-MM format", () => {
  for (const [initialData, value] of [
    [undefined, "2026-01"],
    [{ billing_month: "2026-11" }, "2027-12"],
  ]) {
    const app = setup(initialData);
    let page = app.render();
    const month = find(page, (el) => el.props?.id === "month");
    assert.equal(month.props.type, "month");
    assert.equal(month.props.value, initialData?.billing_month ?? "");
    month.props.onChange({ target: { value } });
    page = app.render();
    submit(page);
    assert.equal(app.submitted[0].billing_month, value);
  }
});

test("requires a valid year and month rather than guessing a year for legacy values", () => {
  for (const value of ["November", "2026-13", "0000-01"]) {
    const app = setup({ billing_month: value });
    let page = app.render();
    assert.equal(find(page, (el) => el.props?.id === "month").props.value, "");
    assert.ok(find(page, (el) => el.props?.role === "alert"));
    submit(page);
    assert.equal(app.submitted.length, 0);
    find(page, (el) => el.props?.id === "month").props.onChange({ target: { value: "2026-11" } });
    page = app.render();
    assert.equal(find(page, (el) => el.props?.role === "alert"), undefined);
    submit(page);
    assert.equal(app.submitted[0].billing_month, "2026-11");
  }
});
