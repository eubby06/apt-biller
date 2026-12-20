import assert from "node:assert/strict";
import test from "node:test";
import { containsText, findAll, row, setup } from "./allInvoicesTestUtils.mjs";

test("navigates pages through URL parameters and preserves other parameters", () => {
  const app = setup((page) => ({
    data: { data: [row(page)], currentPage: page, lastPage: 3, total: 21 },
  }), "page=1&other=keep");
  let view = app.render();
  const button = (label) => findAll(view, (el) => el.type === "button" && containsText(el.props.children, label))[0];
  assert.equal(button("Previous").props.disabled, true);
  button("Next").props.onClick();
  assert.equal(app.state.search.get("page"), "2");
  assert.equal(app.state.search.get("other"), "keep");
  view = app.render();
  assert.equal(containsText(view, "INV-2"), true);
  button("3").props.onClick();
  view = app.render();
  assert.equal(button("Next").props.disabled, true);
  button("Previous").props.onClick();
  assert.equal(app.state.search.get("page"), "2");
  app.state.search = new URLSearchParams("page=1&other=keep");
  view = app.render();
  assert.equal(containsText(view, "INV-1"), true);
});

test("replaces an out-of-range page with the last available page", () => {
  const app = setup((page) => ({
    data: { data: [], currentPage: page, lastPage: 2, total: 11 },
  }), "page=4");
  app.render();
  assert.equal(app.state.search.get("page"), "2");
  assert.equal(app.state.replacements.at(-1), true);
});

test("replaces an invalid page while preserving other parameters", () => {
  const app = setup((page) => ({
    data: { data: [row(page)], currentPage: page, lastPage: 1, total: 1 },
  }), "page=bad&other=keep");
  app.render();
  assert.equal(app.state.search.get("page"), "1");
  assert.equal(app.state.search.get("other"), "keep");
  assert.equal(app.state.replacements.at(-1), true);
});

for (const tenantId of [undefined, 5]) {
  test(`billing month filter combines with status and resets pagination (${tenantId === undefined ? "all" : "tenant"} invoices)`, () => {
    const requests = [];
    const app = setup((page, filters) => {
      requests.push({ page, filters: { ...filters } });
      return { data: {
        data: filters.billing_month === "2026-12" ? [] : [row(page)],
        currentPage: page, lastPage: 3, total: filters.billing_month === "2026-12" ? 0 : 21,
      } };
    }, "page=2&other=keep", tenantId);
    let view = app.render();
    findAll(view, (el) => el.type === "select")[0].props.onChange({ target: { value: "paid" } });
    app.state.search.set("page", "2");
    view = app.render();
    const month = () => findAll(view, (el) => el.type === "input" && el.props.type === "month")[0];
    month().props.onChange({ target: { value: "2026-11" } });
    assert.equal(app.state.search.toString(), "page=1&other=keep");
    view = app.render();
    assert.equal(month().props.value, "2026-11");
    assert.deepEqual(requests.at(-1), {
      page: 1,
      filters: { ...(tenantId === undefined ? {} : { tenant_id: 5 }), status: "paid", billing_month: "2026-11" },
    });
    findAll(view, (el) => el.type === "button" && el.props.children === "Next")[0].props.onClick();
    view = app.render();
    assert.equal(requests.at(-1).page, 2);
    assert.equal(requests.at(-1).filters.billing_month, "2026-11");
    month().props.onChange({ target: { value: "2026-12" } });
    view = app.render();
    assert.equal(containsText(view, "No invoices found."), true);
    month().props.onChange({ target: { value: "" } });
    view = app.render();
    assert.equal(month().props.value, "");
    assert.equal(requests.at(-1).filters.billing_month, null);
    assert.equal(requests.at(-1).filters.status, "paid");
  });
}
