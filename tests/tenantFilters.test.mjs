import assert from "node:assert/strict";
import test from "node:test";
import { filterTenants } from "../src/tenantFilters.ts";

const tenants = [
  { id: 1, name: "Alex Smith", move_in_date: "11-11" },
  { id: 2, name: "Jordan Lee", move_in_date: "11-20" },
  { id: 3, name: "Alex Morgan", move_in_date: "11-14" },
];

test("matches all tenant names when the search is empty or whitespace", () => {
  assert.deepEqual(filterTenants(tenants, ""), tenants);
  assert.deepEqual(filterTenants(tenants, "   "), tenants);
});

test("matches partial names without regard to case", () => {
  assert.deepEqual(filterTenants(tenants, "aLeX"), [tenants[0], tenants[2]]);
});

test("trims leading and trailing spaces from the search", () => {
  assert.deepEqual(filterTenants(tenants, "  Jordan  "), [tenants[1]]);
});

test("returns no rows when an active search has no matches", () => {
  assert.deepEqual(filterTenants(tenants, "not a tenant"), []);
});

test("preserves an empty unfiltered tenant list", () => {
  assert.deepEqual(filterTenants([], ""), []);
});

test("shows all tenants when the due-date status is all", () => {
  assert.deepEqual(
    filterTenants(tenants, "", "all", new Date(2026, 10, 11)),
    tenants,
  );
});

test("filters almost-due tenants using the existing due-date rules", () => {
  assert.deepEqual(
    filterTenants(tenants, "", "almost-due", new Date(2026, 10, 11)),
    [tenants[0]],
  );
});

test("filters by the monthly due date regardless of move-in month", () => {
  const tenant = { id: 4, name: "Taylor", move_in_date: "2025-01-12" };
  assert.deepEqual(
    filterTenants([tenant], "", "almost-due", new Date(2026, 10, 11)),
    [tenant],
  );
});

test("filters tenants that are not almost due", () => {
  assert.deepEqual(
    filterTenants(tenants, "", "not-almost-due", new Date(2026, 10, 11)),
    [tenants[1], tenants[2]],
  );
});

test("treats invalid due dates as not almost due", () => {
  const invalidDateTenant = {
    id: 4,
    name: "Taylor",
    move_in_date: "invalid",
  };
  assert.deepEqual(
    filterTenants(
      [...tenants, invalidDateTenant],
      "",
      "not-almost-due",
      new Date(2026, 10, 11),
    ),
    [tenants[1], tenants[2], invalidDateTenant],
  );
});

test("combines name and due-date status filters", () => {
  assert.deepEqual(
    filterTenants(tenants, "alex", "almost-due", new Date(2026, 10, 11)),
    [tenants[0]],
  );
});
