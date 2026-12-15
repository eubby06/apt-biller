import type { Tenant } from "./types";
import { isAlmostDue } from "./dueDate.ts";

export type TenantDueDateStatus = "all" | "almost-due" | "not-almost-due";

export function filterTenants(
  tenants: Tenant[],
  searchTerm: string,
  dueDateStatus: TenantDueDateStatus = "all",
  today = new Date(),
): Tenant[] {
  const normalizedSearch = searchTerm.trim().toLowerCase();

  return tenants.filter((tenant) => {
    const matchesName =
      !normalizedSearch || tenant.name.toLowerCase().includes(normalizedSearch);
    if (!matchesName || dueDateStatus === "all") return matchesName;

    const almostDue = isAlmostDue(tenant.move_in_date, today);
    return dueDateStatus === "almost-due"
      ? almostDue === true
      : almostDue !== true;
  });
}
