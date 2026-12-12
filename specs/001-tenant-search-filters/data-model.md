# Data Model: Tenant Search and Due-Date Filters

## Existing Tenant

Tenant records are fetched through the existing `useTenants()` hook and typed
by the `Tenant` interface in `src/types.ts`. The filter feature does not change
this interface or persist additional tenant attributes.

Fields used by filtering:

| Field | Existing type | Use |
|---|---|---|
| `name` | `string` | Case-insensitive substring match against trimmed search text |
| `move_in_date` | `string` | Input to existing `isAlmostDue()` classification |

Other tenant fields continue to be displayed and used by existing table
actions, unchanged by filtering.

## Tenant Filter State

The filter state is local to the tenants list view and is not persisted.

| Field | Type | Initial/reset value | Validation and behavior |
|---|---|---|---|
| Name search | `string` | `""` | Trim before matching; compare without letter-case sensitivity; empty after trim matches all names |
| Due-date status | `"all" \| "almost-due" \| "not-almost-due"` | `"all"` | Classify with `isAlmostDue`; invalid (`null`) dates are included as not almost due |

The visible row set is derived from the loaded tenant list. A tenant is included
only when it matches the name predicate **and** the selected due-date predicate.
No tenant data is mutated.

## Empty-State Distinction

- **No records**: The existing tenant list is empty and no active filter has
  removed rows. Preserve the existing empty-list behavior.
- **No filtered results**: At least one filter is active and the derived
  visible row set is empty. Show an explanatory message and a reset action,
  even if the fetched list is empty.
- **Reset**: Set name search to `""` and due-date status to `"all"`.
