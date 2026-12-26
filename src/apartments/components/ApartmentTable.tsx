import { useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import type { Apartment, ApartmentFilters } from "../types/apartment.types";
import type { PaginatedResponses } from "../../interfaces/global";
import { Pencil, Trash2 } from "lucide-react";
import { useApartmentsRemove } from "../api/useApartments";
import { toast } from "sonner";

interface ApartmentTableProps {
  apartments: PaginatedResponses<Apartment>;
  mobileCards: boolean;
  onDeleted?: () => void;
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

export function ApartmentFilterBox({
  filters,
  handleStatusChange,
}: {
  filters: ApartmentFilters;
  handleStatusChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col items-end sm:flex-row sm:justify-end gap-4 mb-6">
      <select
        aria-label="Invoice status"
        value={filters.status ?? ""}
        onChange={(e) => handleStatusChange(e.target.value)}
        className="rounded-md border pl-3 pr-8 py-2 text-sm"
      >
        <option value="">All</option>
        <option value="opened">Opened</option>
        <option value="closed">Closed</option>
      </select>
    </div>
  );
}

function ApartmentCell({
  label,
  mobileCards,
  hideOnMobile = false,
  hideOnDesktop = false,
  emphasize = false,
  children,
}: {
  label: string;
  mobileCards: boolean;
  hideOnMobile?: boolean;
  hideOnDesktop?: boolean;
  emphasize?: boolean;
  children: ReactNode;
}) {
  return (
    <td
      role={mobileCards ? "cell" : undefined}
      className={
        mobileCards
          ? `${hideOnMobile ? "hidden" : "flex items-start justify-between gap-3"} ${emphasize ? "rounded-t-lg bg-slate-800 py-2 text-white md:rounded-none md:bg-transparent md:text-slate-900" : "py-0.5 text-slate-900"} px-4 text-right font-semibold ${hideOnDesktop ? "md:hidden" : "md:table-cell"} md:px-6 md:py-4 md:text-left`
          : "px-6 py-4 font-semibold text-slate-900"
      }
    >
      {mobileCards && (
        <span
          className={`shrink-0 text-left text-xs font-medium uppercase ${emphasize ? "text-white" : "text-slate-500"} md:hidden`}
        >
          {label}
        </span>
      )}
      <span
        className={
          mobileCards
            ? `min-w-0 break-words${emphasize ? " text-base font-bold md:text-sm md:font-semibold" : ""}`
            : undefined
        }
      >
        {children}
      </span>
    </td>
  );
}

export default function ApartmentTable({
  apartments,
  mobileCards = false,
  onDeleted,
}: ApartmentTableProps) {
  const navigate = useNavigate();
  const removeApartment = useApartmentsRemove();

  const deleteApartment = (apartmentId: number) => {
    if (
      !window.confirm(
        `Are you sure you want to delete Invoice #${apartmentId}?`,
      )
    )
      return;
    removeApartment.mutate(apartmentId, {
      onSuccess: () => {
        toast.success("Invoice deleted successfully.");
        onDeleted?.();
      },
      onError: (error) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to delete this invoice.",
        );
      },
    });
  };

  return (
    <table
      role={mobileCards ? "table" : undefined}
      className={
        mobileCards
          ? "block w-full text-left text-sm text-slate-600 md:table md:min-w-max md:border-collapse md:bg-white"
          : "w-full min-w-max border-collapse bg-white text-left text-sm text-slate-600"
      }
    >
      <thead
        className={`${mobileCards ? "hidden md:table-header-group " : ""}bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500`}
      >
        <tr>
          <th scope="col" className="px-6 py-3.5">
            ID
          </th>
          <th scope="col" className="px-6 py-3.5">
            Location
          </th>
          <th scope="col" className="px-6 py-3.5">
            Status
          </th>
          <th scope="col" className="px-6 py-3.5 text-right">
            Actions
          </th>
        </tr>
      </thead>
      <tbody
        role={mobileCards ? "rowgroup" : undefined}
        className={
          mobileCards
            ? "block space-y-2 md:table-row-group md:space-y-0 md:divide-y md:divide-slate-100"
            : "divide-y divide-slate-100"
        }
      >
        {apartments.data.map((apartment) => {
          const apartmentId = apartment.id;
          const apartmentUserId = apartment.userId;
          const apartmentPath =
            apartmentId && apartmentUserId
              ? `/users/${apartmentUserId}/apartments/${encodeURIComponent(apartmentId)}`
              : null;
          const statusBackground =
            apartment.status === "opened" ? "bg-green-50" : "bg-red-50";
          return (
            <tr
              key={apartmentId}
              role={mobileCards ? "row" : undefined}
              className={
                mobileCards
                  ? `block rounded-xl border border-slate-200 ${statusBackground} shadow-sm md:table-row md:rounded-none md:border-0 md:shadow-none md:hover:bg-slate-50/70`
                  : `${statusBackground} hover:bg-slate-50/70 transition-colors duration-150`
              }
            >
              <ApartmentCell
                label="Invoice #"
                mobileCards={mobileCards}
                hideOnMobile
              >
                {apartmentId ?? "Not available"}
              </ApartmentCell>

              <ApartmentCell label="Status" mobileCards={mobileCards}>
                {text(apartment.status) ? (
                  <span
                    className={`px-2 py-1 rounded ${
                      apartment.status === "opened"
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {text(apartment.status.toUpperCase())}
                  </span>
                ) : (
                  "Not available"
                )}
              </ApartmentCell>
              <td
                role={mobileCards ? "cell" : undefined}
                className={
                  mobileCards
                    ? "border-t border-slate-100 px-4 py-2 text-right md:border-0 md:px-6 md:py-4"
                    : "px-6 py-4 text-right"
                }
              >
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    disabled={!apartmentPath}
                    title={
                      !apartmentPath
                        ? "Invoice number or tenant is unavailable"
                        : "Edit Invoice"
                    }
                    aria-label="Edit Invoice"
                    onClick={() => {
                      if (apartmentPath) navigate(`${apartmentPath}/edit`);
                    }}
                    className={`${
                      mobileCards
                        ? "min-h-11 min-w-11 md:min-h-0 md:min-w-0 "
                        : ""
                    }inline-flex items-center justify-center rounded-md p-2 text-indigo-600 transition-colors hover:bg-indigo-50 hover:text-indigo-900 disabled:pointer-events-none disabled:opacity-50`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    disabled={!apartmentId}
                    title={
                      !apartmentId
                        ? "Invoice number is unavailable"
                        : "Delete Invoice"
                    }
                    aria-label="Delete Invoice"
                    onClick={() => {
                      if (apartmentId) deleteApartment(apartmentId);
                    }}
                    className={`${
                      mobileCards
                        ? "min-h-11 min-w-11 md:min-h-0 md:min-w-0 "
                        : ""
                    }inline-flex items-center justify-center rounded-md p-2 text-red-600 transition-colors hover:bg-red-50 hover:text-red-900 disabled:pointer-events-none disabled:opacity-50`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {!apartmentPath && (
                  <p className="mt-1 text-xs text-slate-500">
                    Apartment is unavailable.
                  </p>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
