import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/useInvoices.tsx", import.meta.url), "utf8");
const javascript = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText;

function hooks(api, invalidated = []) {
  const exports = {};
  runInNewContext(javascript, {
    exports,
    require: (name) => {
      if (name === "./api") return api;
      if (name === "./invoicePage.ts") return {
        INVOICES_PER_PAGE: 10,
      };
      if (name === "./interfaces/invoice") return { mapInvoiceDtoToModel: (invoice) => invoice };
      if (name === "@tanstack/react-query") return {
        useQuery: (options) => options,
        useMutation: (options) => options,
        useQueryClient: () => ({ invalidateQueries: ({ queryKey }) => invalidated.push(Array.from(queryKey)) }),
      };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  return exports;
}

test("requests the selected page and keeps page-specific cache keys", async () => {
  let request;
  const api = { get: async (url, config) => {
    request = { url, params: { ...config.params } };
    return { data: { data: [], current_page: 2, last_page: 3, total: 21 } };
  } };
  const module = hooks(api);
  const first = module.useAllInvoices(1, {});
  const second = module.useAllInvoices(2, {});
  assert.notEqual(JSON.stringify(first.queryKey), JSON.stringify(second.queryKey));
  const result = await second.queryFn();
  assert.deepEqual(request, { url: "/invoices", params: { page: 2, per_page: 10 } });
  assert.equal(result.currentPage, 2);
  assert.equal(result.lastPage, 3);
});

test("sends a billing month with other filters and omits it when cleared", async () => {
  let params;
  const module = hooks({ get: async (_url, config) => {
    params = { ...config.params };
    return { data: { data: [], current_page: 1, last_page: 1, total: 0 } };
  } });
  const filtered = module.useAllInvoices(1, { tenant_id: 5, status: "paid", billing_month: "2026-11" });
  const cleared = module.useAllInvoices(1, { tenant_id: 5, status: "paid", billing_month: null });
  assert.notEqual(JSON.stringify(filtered.queryKey), JSON.stringify(cleared.queryKey));
  await filtered.queryFn();
  assert.deepEqual(params, { page: 1, per_page: 10, tenant_id: 5, status: "paid", billing_month: "2026-11" });
  await cleared.queryFn();
  assert.deepEqual(params, { page: 1, per_page: 10, tenant_id: 5, status: "paid" });
});

test("reads nested Laravel metadata and rejects missing pagination metadata", async () => {
  let response = { data: [], meta: { current_page: 2, last_page: 3, total: 21 } };
  const module = hooks({ get: async () => ({ data: response }) });
  const query = module.useAllInvoices(2, {});
  const result = await query.queryFn();
  assert.equal(result.currentPage, 2);
  assert.equal(result.lastPage, 3);
  assert.equal(result.total, 21);
  response = { data: [] };
  await assert.rejects(query.queryFn(), /Invalid invoice pagination metadata/);
});

test("surfaces request failures and invalidates invoice pages after mutations", async () => {
  const invalidated = [];
  const module = hooks({ get: async () => { throw new Error("offline"); } }, invalidated);
  await assert.rejects(module.useAllInvoices(1, {}).queryFn(), /offline/);
  for (const mutation of [module.useInvoicesCreate(), module.useInvoicesUpdate(), module.useInvoicesRemove()]) {
    invalidated.length = 0;
    mutation.onSuccess();
    assert.ok(invalidated.some((key) => key[0] === "allInvoices"));
    assert.ok(invalidated.some((key) => key[0] === "invoicesByTenant"));
    assert.ok(invalidated.some((key) => key[0] === "invoices"));
  }
});
