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
        mapInvoicePage: (data, page) => ({ data, page, items: data.data }),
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

test("tenant pagination requests the selected page and keeps tenant-specific cache keys", async () => {
  let request;
  const api = { get: async (url, config) => {
    request = { url, params: { ...config.params } };
    return { data: { data: [{ invoiceNumber: "INV-1" }] } };
  } };
  const module = hooks(api);
  const first = module.useTenantInvoicePage(5, 1);
  const second = module.useTenantInvoicePage(5, 2);
  const otherTenant = module.useTenantInvoicePage(6, 2);
  assert.notEqual(JSON.stringify(first.queryKey), JSON.stringify(second.queryKey));
  assert.notEqual(JSON.stringify(second.queryKey), JSON.stringify(otherTenant.queryKey));
  const result = await second.queryFn();
  assert.deepEqual(request, { url: "/invoices", params: { tenant_id: 5, page: 2, per_page: 10 } });
  assert.equal(result.items[0].tenantId, 5);
  assert.equal(module.useTenantInvoicePage(0, 1).enabled, false);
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
