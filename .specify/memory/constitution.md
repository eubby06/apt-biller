<!--
Sync Impact Report
Version change: none -> 1.0.0 (initial constitution)
Modified principles: none; established Strict TypeScript, Type-Only Imports,
  Consistent Component Organization, Existing Routing and Data Patterns, and
  Verified Changes
Added sections: Technology and Project Constraints; Development Workflow
Removed sections: none
Follow-up TODOs: TODO(RATIFICATION_DATE) - original adoption date is unknown
-->
# apt-biller Constitution

## Core Principles

### I. Strict TypeScript
Application TypeScript MUST pass compiler checks with `strict: true` enabled in
`tsconfig.app.json`. Contributors MUST model data and component contracts with
explicit types, narrow values at runtime boundaries, and fix type errors rather
than suppressing them with `any`, unsafe assertions, or relaxed compiler options.
This keeps API and UI behavior verifiable as the application evolves.

### II. Type-Only Imports
Symbols used only as types MUST be imported with `import type` (or an inline
`type` specifier in a mixed import). Runtime values MUST use ordinary imports.
This follows the project's `verbatimModuleSyntax` setting and makes emitted
module dependencies explicit.

### III. Consistent Component Organization
React components MUST use PascalCase filenames and component names. Reusable UI,
route-level screens, hooks, and shared types MUST follow the existing naming
patterns (`Button.tsx`, route screen names, `use*.tsx`, and `types.ts`) and remain
in the existing flat `src/` structure unless a concrete feature warrants a
focused subdirectory. Related files MUST be organized consistently, and
unrelated files MUST NOT be moved as part of feature work. Component props MUST
have explicit types defined alongside the component or in the shared types
module when reused.

### IV. Existing Routing and Data Patterns
Routes MUST use the React Router route tree in `App.tsx`, preserving nested
layouts and protected-route behavior. Server state MUST use TanStack Query
through focused `use*` hooks; HTTP requests MUST use the shared Axios client in
`api.ts`. Queries MUST have stable keys containing their distinguishing inputs,
and mutations MUST invalidate affected cached queries. Request results and
errors MUST remain explicit and typed; failures MUST NOT be hidden behind
success-shaped fallback values.

### V. Verified Changes
Behavior changes MUST include or update focused automated tests using the
project's existing Node.js test conventions. Before completing a change,
contributors MUST run the existing linter, TypeScript/production build, and test
suite, and MUST report any checks that fail rather than claiming success.
Verification is required to detect regressions in this application's routes,
data flows, and UI behavior.

## Technology and Project Constraints

The application uses React and TypeScript with Vite, React Router for navigation,
TanStack Query for server-state management, and Axios for HTTP. Styling MUST
follow the existing Tailwind CSS v4 utility-class conventions; global styles
belong in `index.css`, and component or application-specific styles MUST follow
the current CSS organization. Contributors MUST prefer existing dependencies
and patterns over introducing another framework or styling/data-fetching
approach; additions require a concrete need.

## Development Workflow

The repository's source is under `src/`, with automated tests under `tests/`.
The required verification commands are:

- `npm run lint`
- `npm run build`
- `node --test tests/*.test.mjs`

The project currently has no `npm test` script, so contributors MUST use the
Node test command above unless the repository establishes a maintained test
script. Changes MUST add or adjust focused tests for changed behavior; a passing
build alone is not a substitute for running the tests.

## Governance

This constitution governs feature design and implementation in this repository.
Amendments MUST document the reason for the change, preserve applicable
conventions, and be reviewed for consistency with the project configuration.
Contributors and reviewers MUST check proposed changes against the principles
and required verification commands above. If a check cannot pass, the reason
and any known pre-existing failure MUST be reported before the task is
considered complete.

Versioning follows semantic versioning: MAJOR for backward-incompatible
governance changes, MINOR for new principles or materially expanded
requirements, and PATCH for clarifications and non-semantic wording changes.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE) | **Last Amended**: 2026-12-12
