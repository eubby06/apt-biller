import assert from "node:assert/strict";
import test from "node:test";
import { containsText, findAll, row, setup } from "./allInvoicesTestUtils.mjs";

test("navigates pages through URL parameters and preserves other parameters", () => {
  const app = setup((page) => ({
    data: { items: [row(page)], currentPage: page, lastPage: 3, total: 21 },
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
    data: { items: [], currentPage: page, lastPage: 2, total: 11 },
  }), "page=4");
  app.render();
  assert.equal(app.state.search.get("page"), "2");
  assert.equal(app.state.replacements.at(-1), true);
});

test("replaces an invalid page while preserving other parameters", () => {
  const app = setup((page) => ({
    data: { items: [row(page)], currentPage: page, lastPage: 1, total: 1 },
  }), "page=bad&other=keep");
  app.render();
  assert.equal(app.state.search.get("page"), "1");
  assert.equal(app.state.search.get("other"), "keep");
  assert.equal(app.state.replacements.at(-1), true);
});
