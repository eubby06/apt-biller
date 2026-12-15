import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "./Button";
import { useTenants, useTenantsRemove } from "./useTenants";
import type { Tenant } from "./types";
import { isAlmostDue, getDueDate } from "./dueDate";
import { toast } from "sonner";
import { filterTenants, type TenantDueDateStatus } from "./tenantFilters";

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

      <div className="w-full mx-auto p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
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

        {/* 1. Responsive Scroll Container */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-max border-collapse bg-white text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-6 py-3.5">
                  ID
                </th>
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
                  Is Billed
                </th>
                <th scope="col" className="px-6 py-3.5 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTenants.length === 0 && hasActiveFilters ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center">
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
                  return (
                    <tr
                      key={tenant.id}
                      className="hover:bg-slate-50/70 transition-colors duration-150 cursor-pointer"
                    >
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {tenant.id}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {tenant.name}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {tenant.unit}
                      </td>
                      <td
                        className={`px-6 py-4 font-semibold ${
                          almostDue ? "text-red-600" : "text-slate-900"
                        }`}
                      >
                        {almostDue === null
                          ? `Invalid due date: ${tenant.move_in_date}`
                          : getDueDate(tenant.move_in_date)}{" "}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {tenant.is_invoice_created ? "Yes" : "No"}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => {
                            if (tenant.id !== undefined) {
                              showInvoices(tenant.id);
                            }
                          }}
                          className="px-2 text-sm font-semibold text-indigo-600 hover:text-indigo-900 transition-colors"
                        >
                          Invoices
                        </button>
                        <button
                          onClick={() => {
                            navigation(`/tenants/${tenant.id}/edit`);
                          }}
                          className="px-2 text-sm font-semibold text-indigo-600 hover:text-indigo-900 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            deleteTenant(Number(tenant.id));
                          }}
                          className="px-2 text-sm font-semibold text-indigo-600 hover:text-indigo-900 transition-colors"
                        >
                          Delete
                        </button>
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
