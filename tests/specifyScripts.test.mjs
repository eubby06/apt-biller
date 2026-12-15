import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const scripts = fileURLToPath(new URL("../.specify/scripts/bash/", import.meta.url));

function fixture(t) {
  const root = mkdtempSync(path.join(tmpdir(), "apt-biller-specify-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(path.join(root, ".specify", "templates"), { recursive: true });
  writeFileSync(path.join(root, ".specify", "templates", "plan-template.md"), "# Plan [DATE]\n");
  writeFileSync(path.join(root, ".specify", "templates", "tasks-template.md"), "# Tasks\n");
  const env = { ...process.env, SPECIFY_INIT_DIR: root };
  delete env.SPECIFY_FEATURE;
  delete env.SPECIFY_FEATURE_DIRECTORY;
  delete env.SPECIFY_FEATURE_NO_PERSIST;
  return { root, env };
}

function run(script, env, ...args) {
  return JSON.parse(execFileSync(path.join(scripts, script), args, {
    env,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }));
}

test("setup scripts preserve special characters in feature paths and branch names", (t) => {
  const { root, env } = fixture(t);
  const feature = "specs/feature 'quoted' $cash";
  const featureDir = path.join(root, feature);
  mkdirSync(featureDir, { recursive: true });
  writeFileSync(path.join(featureDir, "spec.md"), "# Specification\n");
  writeFileSync(path.join(root, ".specify", "feature.json"), JSON.stringify({ feature_directory: feature }));
  env.SPECIFY_FEATURE = "branch 'quoted' $cash";

  const paths = run("check-prerequisites.sh", env, "--json", "--paths-only");
  assert.equal(paths.FEATURE_DIR, featureDir);
  assert.equal(paths.FEATURE_SPEC, path.join(featureDir, "spec.md"));
  assert.equal(paths.BRANCH, env.SPECIFY_FEATURE);

  const plan = run("setup-plan.sh", env, "--json");
  assert.equal(plan.IMPL_PLAN, path.join(featureDir, "plan.md"));
  assert.match(readFileSync(plan.IMPL_PLAN, "utf8"), /^# Plan \d{4}-\d{2}-\d{2}\n$/);

  const tasks = run("setup-tasks.sh", env, "--json");
  assert.equal(tasks.FEATURE_DIR, featureDir);
  assert.equal(tasks.TASKS_TEMPLATE_CONTENT, "# Tasks\n");
  assert.deepEqual(tasks.AVAILABLE_DOCS, []);
});

test("read-only resolution does not persist overrides, but normal resolution does", (t) => {
  const { root, env } = fixture(t);
  const featureFile = path.join(root, ".specify", "feature.json");
  const original = JSON.stringify({ feature_directory: "specs/original" });
  writeFileSync(featureFile, original);
  env.SPECIFY_FEATURE_DIRECTORY = "specs/new feature";

  const paths = run("check-prerequisites.sh", env, "--json", "--paths-only");
  assert.equal(paths.FEATURE_DIR, path.join(root, env.SPECIFY_FEATURE_DIRECTORY));
  assert.equal(readFileSync(featureFile, "utf8"), original);

  run("setup-plan.sh", env, "--json");
  assert.equal(JSON.parse(readFileSync(featureFile, "utf8")).feature_directory, env.SPECIFY_FEATURE_DIRECTORY);
});

test("path resolution reports invalid project roots", (t) => {
  const { root, env } = fixture(t);
  env.SPECIFY_INIT_DIR = path.join(root, "missing");
  const result = spawnSync(path.join(scripts, "check-prerequisites.sh"), ["--json", "--paths-only"], {
    env,
    encoding: "utf8",
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /SPECIFY_INIT_DIR does not point to an existing directory/);
});
