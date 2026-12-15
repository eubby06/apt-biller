import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

function load(file, dependencies) {
  const javascript = ts.transpileModule(readFileSync(new URL(file, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const exports = {};
  runInNewContext(javascript, { exports, require: (name) => {
    if (name in dependencies) return dependencies[name];
    return () => null;
  } });
  return exports;
}

test("registers All Invoices under the protected layout", () => {
  let routes;
  const App = load("../src/App.tsx", {
    "react/jsx-runtime": { jsx: (type, props) => ({ type, props }) },
    "react-router-dom": {
      createBrowserRouter: (value) => { routes = value; return {}; },
      Outlet: () => null,
      RouterProvider: () => null,
    },
  });
  assert.ok(App.default);
  const protectedChildren = routes[1].children[0].children;
  assert.ok(protectedChildren.some((route) => route.path === "invoices"));
});

test("navigation links to All Invoices", () => {
  const source = readFileSync(new URL("../src/Layout.tsx", import.meta.url), "utf8");
  assert.ok(source.includes('to="/invoices"'));
  assert.match(source, />\s*All Invoices\s*</);
});
