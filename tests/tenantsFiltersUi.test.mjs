import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { filterTenants } from "../src/tenantFilters.ts";
import { formatMonthDay, getDueDate, isAlmostDue } from "../src/dueDate.ts";

const source = readFileSync(new URL("../src/Tenants.tsx", import.meta.url), "utf8");
const javascript = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    jsx: ts.JsxEmit.ReactJSX,
    esModuleInterop: true,
  },
}).outputText;

function setup(tenants) {
  const states = [];
  let stateIndex = 0;
  const exports = {};
  const Button = () => null;
  runInNewContext(javascript, {
    exports,
    require: (name) => {
      if (name === "react") {
        return {
          useState: (initial) => {
            const currentIndex = stateIndex++;
            if (!(currentIndex in states)) states[currentIndex] = initial;
            return [states[currentIndex], (value) => { states[currentIndex] = value; }];
          },
        };
      }
      if (name === "react/jsx-runtime") {
        return {
          jsx: (type, props) => ({ type, props }),
          jsxs: (type, props) => ({ type, props }),
          Fragment: Symbol("Fragment"),
        };
      }
      if (name === "react-router-dom") return { useNavigate: () => () => {} };
      if (name === "./Button") return Button;
      if (name === "./useTenants") {
        return {
          useTenants: () => ({ data: tenants }),
          useTenantsRemove: () => ({ mutate: () => {} }),
        };
      }
      if (name === "./dueDate") return { formatMonthDay, getDueDate, isAlmostDue };
      if (name === "./tenantFilters") return { filterTenants };
      if (name === "sonner") return { toast: { success: () => {}, error: () => {} } };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  return {
    Button,
    render: () => {
      stateIndex = 0;
      return exports.default();
    },
  };
}

function find(element, predicate) {
  if (!element || typeof element !== "object") return undefined;
  if (predicate(element)) return element;
  const children = element.props?.children;
  for (const child of Array.isArray(children) ? children : [children]) {
    const result = find(child, predicate);
    if (result) return result;
  }
}

function containsText(element, text) {
  if (element === text) return true;
  if (Array.isArray(element)) return element.some((child) => containsText(child, text));
  if (!element || typeof element !== "object") return false;
  return containsText(element.props?.children, text);
}

const tenants = [
  {
    id: 1,
    name: "Alex Smith",
    unit: 1,
    move_in_date: "11-11",
    total_heads: 1,
    rent_amount: 1000,
    internet_plan: "none",
    has_car: false,
  },
];

test("shows a clear no-results message and reset restores both controls", () => {
  const app = setup(tenants);
  let page = app.render();
  const search = find(page, (element) => element.type === "input" && element.props.id === "tenant-search");
  search.props.onChange({ target: { value: "No match" } });
  page = app.render();

  assert.equal(containsText(page, "No tenants match your filters."), true);
  const reset = find(page, (element) => element.type === app.Button && element.props.children === "Reset filters");
  assert.ok(reset);
  reset.props.onClick();
  page = app.render();

  assert.equal(find(page, (element) => element.type === "input" && element.props.id === "tenant-search").props.value, "");
  assert.equal(find(page, (element) => element.type === "select" && element.props.id === "tenant-due-date-status").props.value, "all");
  assert.equal(containsText(page, "Alex Smith"), true);
});

test("does not show the filtered empty state for an unfiltered empty list", () => {
  const page = setup([]).render();
  assert.equal(containsText(page, "No tenants match your filters."), false);
});

test("offers all due-date filter options", () => {
  const page = setup(tenants).render();
  const select = find(page, (element) => element.type === "select" && element.props.id === "tenant-due-date-status");
  assert.deepEqual(
    Array.from(select.props.children, (option) => option.props.value),
    ["all", "almost-due", "not-almost-due"],
  );
});

test("tenant rows become compact mobile cards with the existing fields and actions", () => {
  const page = setup(tenants).render();
  const table = find(page, (element) => element.type === "table");
  const heading = find(table, (element) => element.type === "td" && element.props.className?.includes("bg-slate-800"));
  assert.match(table.props.className, /\bblock\b.*md:table/);
  assert.match(heading.props.className, /text-white.*md:hidden/);
  assert.equal(containsText(heading, "Alex Smith"), true);
  const name = find(heading, (element) => element.type === "span" && element.props.children === "Alex Smith");
  assert.match(name.props.className, /font-bold/);
  for (const text of ["Unit #", "Due Date", "Is Billed", "Invoices", "Edit", "Delete"]) {
    assert.equal(containsText(table, text), true, text);
  }
});
