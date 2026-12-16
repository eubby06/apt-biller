import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

function setup() {
  const source = readFileSync(new URL("../src/Layout.tsx", import.meta.url), "utf8");
  const javascript = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  let open = false;
  let keydown;
  let cleanup;
  let focusCount = 0;
  const exports = {};
  const jsx = (type, props) => typeof type === "function" ? type(props) : { type, props };
  runInNewContext(javascript, {
    exports,
    window: {
      addEventListener: (name, handler) => { if (name === "keydown") keydown = handler; },
      removeEventListener: (name) => { if (name === "keydown") keydown = undefined; },
    },
    require: (name) => {
      if (name === "react") return {
        useState: () => [open, (value) => { open = typeof value === "function" ? value(open) : value; }],
        useRef: () => ({ current: { focus: () => { focusCount++; } } }),
        useEffect: (effect) => { cleanup = effect(); },
      };
      if (name === "react/jsx-runtime") return { jsx, jsxs: jsx, Fragment: "fragment" };
      if (name === "react-router-dom") return { Link: "link" };
      if (name === "./useAuth") return { useLogout: () => ({ mutate: () => {} }) };
      if (name === "sonner") return { Toaster: "toaster" };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  return {
    render: () => { cleanup?.(); cleanup = undefined; return exports.default({ children: "Content" }); },
    escape: () => keydown?.({ key: "Escape" }),
    focusCount: () => focusCount,
  };
}

function find(element, predicate) {
  if (!element || typeof element !== "object") return [];
  if (Array.isArray(element)) return element.flatMap((child) => find(child, predicate));
  return [
    ...(predicate(element) ? [element] : []),
    ...find(element.props?.children, predicate),
  ];
}

test("mobile navigation opens and closes via links, backdrop and Escape", () => {
  const app = setup();
  let page = app.render();
  const toggle = () => find(page, (el) => el.props?.["aria-controls"] === "main-navigation")[0];
  const sidebar = () => find(page, (el) => el.type === "aside")[0];
  assert.equal(toggle().props["aria-expanded"], false);
  assert.match(sidebar().props.className, /^hidden .*md:block/);

  toggle().props.onClick();
  page = app.render();
  assert.equal(toggle().props["aria-expanded"], true);
  assert.match(sidebar().props.className, /^block /);
  const links = find(sidebar(), (el) => el.type === "link");
  assert.deepEqual(links.map((link) => link.props.to), ["/", "/tenants", "/invoices", "/settings"]);
  links[1].props.onClick();
  page = app.render();
  assert.equal(toggle().props["aria-expanded"], false);

  toggle().props.onClick();
  page = app.render();
  find(page, (el) => el.type === "button" && el.props["aria-label"] === "Close navigation" && !el.props["aria-controls"])[0].props.onClick();
  page = app.render();
  assert.equal(toggle().props["aria-expanded"], false);

  toggle().props.onClick();
  page = app.render();
  app.escape();
  page = app.render();
  assert.equal(toggle().props["aria-expanded"], false);
  assert.equal(app.focusCount(), 1);
});
