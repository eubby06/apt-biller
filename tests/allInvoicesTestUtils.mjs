import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import * as invoicePage from "../src/invoicePage.ts";

export function setup(query, initialSearch = "page=1", tenantId) {
  const state = {
    search: new URLSearchParams(initialSearch), query, replacements: [],
    navigations: [], deleted: [], messages: [], confirm: true, failDelete: false,
    filters: undefined,
  };
  const jsxRuntime = {
    jsx: (type, props) => typeof type === "function" ? type(props) : { type, props },
    jsxs: (type, props) => typeof type === "function" ? type(props) : { type, props },
    Fragment: "fragment",
  };
  const router = {
    useSearchParams: () => [state.search, (next, options) => {
      state.search = new URLSearchParams(next);
      state.replacements.push(options?.replace === true);
    }],
    useNavigate: () => (path) => state.navigations.push(path),
    useParams: () => ({ tenantId: String(tenantId) }),
  };
  const paginationSource = readFileSync(new URL("../src/InvoicePagination.tsx", import.meta.url), "utf8");
  const paginationJs = ts.transpileModule(paginationSource, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const paginationExports = {};
  runInNewContext(paginationJs, {
    exports: paginationExports,
    URLSearchParams,
    require: (name) => {
      if (name === "react") return { useEffect: (callback) => callback() };
      if (name === "react/jsx-runtime") return jsxRuntime;
      if (name === "react-router-dom") return router;
      if (name === "./invoicePage.ts") return invoicePage;
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  const hookSource = readFileSync(new URL("../src/useInvoicePagination.ts", import.meta.url), "utf8");
  const hookJs = ts.transpileModule(hookSource, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText;
  const hookExports = {};
  runInNewContext(hookJs, {
    exports: hookExports,
    URLSearchParams,
    require: (name) => {
      if (name === "react") return { useEffect: (callback) => callback() };
      if (name === "react-router-dom") return router;
      if (name === "./invoicePage.ts") return invoicePage;
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  const tableSource = readFileSync(new URL("../src/InvoiceTable.tsx", import.meta.url), "utf8");
  const tableJs = ts.transpileModule(tableSource, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const tableExports = {};
  runInNewContext(tableJs, {
    exports: tableExports,
    window: { confirm: () => state.confirm },
    require: (name) => {
      if (name === "react/jsx-runtime") return jsxRuntime;
      if (name === "react-router-dom") return router;
      if (name === "./useInvoices") return { useInvoicesRemove: () => ({
        mutate: (number, options) => {
          state.deleted.push(number);
          if (state.failDelete) options.onError("failure");
          else options.onSuccess();
        },
      }) };
      if (name === "./FormatCurrency") return { formatCurrency: (value) => `PHP ${value}` };
      if (name === "./invoicePage.ts") return invoicePage;
      if (name === "./FormatTimestamp") return { __esModule: true, default: ({ timestamp }) => ({ type: "span", props: { children: timestamp } }) };
      if (name === "sonner") return { toast: { success: (message) => state.messages.push(message), error: (message) => state.messages.push(message) } };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  const source = readFileSync(new URL(tenantId === undefined ? "../src/AllInvoices.tsx" : "../src/Invoices.tsx", import.meta.url), "utf8");
  const javascript = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const exports = {};
  runInNewContext(javascript, {
    exports,
    URLSearchParams,
    require: (name) => {
      if (name === "react") return { useState: (initial) => {
        if (state.filters === undefined) state.filters = initial;
        return [state.filters, (next) => {
          state.filters = typeof next === "function" ? next(state.filters) : next;
        }];
      } };
      if (name === "react/jsx-runtime") return jsxRuntime;
      if (name === "react-router-dom") return router;
      if (name === "./useInvoices") return {
        useAllInvoices: (page, filters) => state.query(page, filters),
      };
      if (name === "./InvoicePagination") return { __esModule: true, ...paginationExports };
      if (name === "./useInvoicePagination") return hookExports;
      if (name === "./InvoiceTable") return { __esModule: true, ...tableExports };
      if (name === "./Button") return { __esModule: true, default: ({ children }) => ({ type: "button", props: { children } }) };
      if (name === "./invoicePage.ts") return invoicePage;
      if (name === "./FormatCurrency") return { formatCurrency: (value) => `PHP ${value}` };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  return { state, render: () => exports.default() };
}

export function findAll(element, predicate) {
  if (!element || typeof element !== "object") return [];
  if (Array.isArray(element)) return element.flatMap((child) => findAll(child, predicate));
  const result = predicate(element) ? [element] : [];
  const children = element.props?.children;
  for (const child of Array.isArray(children) ? children : [children]) {
    result.push(...findAll(child, predicate));
  }
  return result;
}

export function containsText(element, text) {
  if (typeof element === "string" || typeof element === "number") return String(element).includes(text);
  if (Array.isArray(element)) return element.some((child) => containsText(child, text));
  if (!element || typeof element !== "object") return false;
  return containsText(element.props?.children, text);
}

export function row(id, overrides = {}) {
  return {
    id, invoiceNumber: `INV-${id}`, tenant: { name: "Alex" }, billingMonth: "November",
    total: 0, status: "unpaid", tenantId: 7,
    prevDate: "2026-10-01", prevReading: 12,
    currDate: "2026-11-01", currReading: 13, ...overrides,
  };
}
