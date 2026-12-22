import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "./Button";
import { useTenants, useTenantsRemove } from "./useTenants";
import type { Tenant } from "./types";
import { isAlmostDue, getDueDate } from "./dueDate";
import { toast } from "sonner";
import { filterTenants, type TenantDueDateStatus } from "./tenantFilters";
import { FileText, Pencil, Trash2 } from "lucide-react";

const INPUT_CLASSES =
  "block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm";
const LABEL_CLASSES = "block text-sm font-medium text-slate-700 mb-1";

const App: React.FC = () => {
  const { data: tenants, isLoading, isError, error } = useTenants();
  const [searchTerm, setSearchTerm] = useState("");
  const [dueDateStatus, setDueDateStatus] =
    useState<TenantDueDateStatus>("all");
  const navigation = useNavigate();
  const removeTenant = useTenantsRemove();
  const filteredTenants = filterTenants(
    tenants ?? [],
    searchTerm,
    dueDateStatus,
  );
  const hasActiveFilters =
    searchTerm.trim().length > 0 || dueDateStatus !== "all";
  const showInvoices = (id: number) => {
    navigation(`/tenants/${id}/invoices`);
  };

  const newTenant = () => {
    navigation("/tenants/create");
  };

  const deleteTenant = (tenantId: number) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete Tenant #${tenantId}?`,
    );

    if (confirmed) {
      removeTenant.mutate(tenantId, {
        onSuccess: () => {
          toast.success("Tenant deleted successfully.");
          return navigation(`/tenants`);
        },
        onError: (error) => {
          const message =
            error instanceof Error
              ? error.message
              : "Failed to delete this tenant.";

          toast.error(message);
        },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading profile...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-screen text-red-500">
        Error: {error.message}
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between pb-3">
        <div>
          <h1 className="text-3xl">Tenants</h1>
        </div>

        <Button onClick={newTenant} variant="primary">
          New Tenant
        </Button>
      </div>

      <div className="w-full mx-auto p-4 md:p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tenant-search" className={LABEL_CLASSES}>
              Search tenants
            </label>
            <input
              id="tenant-search"
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className={INPUT_CLASSES}
              placeholder="Search by name"
            />
          </div>
          <div>
            <label htmlFor="tenant-due-date-status" className={LABEL_CLASSES}>
              Due date status
            </label>
            <select
              id="tenant-due-date-status"
              value={dueDateStatus}
              onChange={(event) => {
                const value = event.target.value;
                if (
                  value === "all" ||
                  value === "almost-due" ||
                  value === "not-almost-due"
                ) {
                  setDueDateStatus(value);
                }
              }}
              className={INPUT_CLASSES}
            >
              <option value="all">All</option>
              <option value="almost-due">Almost due</option>
              <option value="not-almost-due">Not almost due</option>
            </select>
          </div>
        </div>

        <div className="md:overflow-x-auto">
          <table
            role="table"
            className="block w-full text-left text-sm text-slate-600 md:table md:min-w-max md:border-collapse md:bg-white"
          >
            <thead className="hidden md:table-header-group bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-6 py-3.5">
                  Name
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Unit #
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Due Date
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Status
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody
              role="rowgroup"
              className="block space-y-2 md:table-row-group md:space-y-0 md:divide-y md:divide-slate-100"
            >
              {filteredTenants.length === 0 && hasActiveFilters ? (
                <tr role="row" className="block md:table-row">
                  <td
                    role="cell"
                    colSpan={6}
                    className="block px-6 py-8 text-center md:table-cell"
                  >
                    <p className="mb-4 text-slate-600">
                      No tenants match your filters.
                    </p>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setSearchTerm("");
                        setDueDateStatus("all");
                      }}
                    >
                      Reset filters
                    </Button>
                  </td>
                </tr>
              ) : (
                filteredTenants.map((tenant: Tenant) => {
                  const almostDue = isAlmostDue(tenant.move_in_date);
                  const statusBackground = tenant.is_invoice_created
                    ? "bg-green-50"
                    : "bg-red-50";
                  return (
                    <tr
                      key={tenant.id}
                      role="row"
                      className={
                        statusBackground +
                        " block rounded-xl border border-slate-200 shadow-sm md:table-row md:rounded-none md:border-0 md:shadow-none md:hover:bg-slate-50/70"
                      }
                    >
                      {/* Mobile View (< md) */}
                      <td
                        role="cell"
                        className="flex items-center justify-between gap-3 rounded-t-lg bg-slate-800 px-4 py-2.5 text-right text-white md:hidden"
                      >
                        <span className="text-xs font-medium uppercase text-slate-300">
                          Name
                        </span>

                        <div className="flex min-w-0 items-center gap-2.5">
                          {tenant.avatar_url ? (
                            <img
                              src={tenant.avatar_url}
                              alt={tenant.name}
                              className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-white/20"
                            />
                          ) : (
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold uppercase text-white">
                              {tenant.name?.charAt(0) ?? "T"}
                            </div>
                          )}
                          <span className="min-w-0 break-words text-base font-bold">
                            {tenant.name}
                          </span>
                        </div>
                      </td>

                      {/* Desktop View (>= md) */}
                      <td
                        role="cell"
                        className="hidden whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900 md:table-cell"
                      >
                        <div className="flex items-center gap-3">
                          {tenant.avatar_url ? (
                            <img
                              src={tenant.avatar_url}
                              alt={tenant.name}
                              className="h-9 w-9 shrink-0 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold uppercase text-indigo-700">
                              {tenant.name?.charAt(0) ?? "T"}
                            </div>
                          )}
                          <span>{tenant.name}</span>
                        </div>
                      </td>

                      <td
                        role="cell"
                        className="flex justify-between gap-3 px-4 py-0.5 font-semibold text-slate-900 md:table-cell md:px-6 md:py-4"
                      >
                        <span className="text-xs font-medium uppercase text-slate-500 md:hidden">
                          Unit #
                        </span>
                        {tenant.unit}
                      </td>
                      <td
                        role="cell"
                        className={`flex justify-between gap-3 px-4 py-0.5 text-right font-semibold md:table-cell md:px-6 md:py-4 md:text-left ${
                          almostDue ? "text-red-600" : "text-slate-900"
                        }`}
                      >
                        <span className="shrink-0 text-left text-xs font-medium uppercase text-slate-500 md:hidden">
                          Due Date
                        </span>
                        {almostDue === null
                          ? `Invalid due date: ${tenant.move_in_date}`
                          : getDueDate(tenant.move_in_date)}{" "}
                      </td>
                      <td
                        role="cell"
                        className="flex justify-between gap-3 px-4 py-0.5 font-semibold text-slate-900 md:table-cell md:px-6 md:py-4"
                      >
                        <span className="text-xs font-medium uppercase text-slate-500 md:hidden">
                          Status
                        </span>
                        {tenant.is_invoice_created ? (
                          <p className="text-green-500">Invoice Created</p>
                        ) : (
                          <p className="text-red-500">
                            Require Invoice Creation
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (tenant.id !== undefined) {
                                showInvoices(tenant.id);
                              }
                            }}
                            title="View Invoices"
                            aria-label="View Invoices"
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-indigo-600 hover:bg-indigo-50 hover:text-indigo-900 transition-colors md:min-h-0 md:min-w-0"
                          >
                            <FileText className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              navigation(`/tenants/${tenant.id}/edit`);
                            }}
                            title="Edit Tenant"
                            aria-label="Edit Tenant"
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-indigo-600 hover:bg-indigo-50 hover:text-indigo-900 transition-colors md:min-h-0 md:min-w-0"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              deleteTenant(Number(tenant.id));
                            }}
                            title="Delete Tenant"
                            aria-label="Delete Tenant"
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-red-600 hover:bg-red-50 hover:text-red-900 transition-colors md:min-h-0 md:min-w-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default App;
