import { useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { formatCurrency } from "./FormatCurrency";
import FormatTimestamp from "./FormatTimestamp";
import type { Invoice, InvoiceFilters } from "./interfaces/invoice";
import type { PaginatedResponses } from "./interfaces/global";
import { useInvoicesRemove } from "./useInvoices";
import { MessageSquare, Pencil, Trash2 } from "lucide-react";

interface InvoiceTableProps {
  invoices: PaginatedResponses<Invoice>;
  showTenantDetails?: boolean;
  mobileCards?: boolean;
  onDeleted?: () => void;
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function amount(value: unknown): number | null {
  if (
    typeof value !== "number" &&
    (typeof value !== "string" || !value.trim())
  ) {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function sumAmounts(
  invoices: PaginatedResponses<Invoice>["data"],
  field: "total" | "electricityAmount" | "waterAmount",
): number | null {
  return invoices.reduce<number | null>((sum, invoice) => {
    const value = amount(invoice[field]);
    if (sum === null || value === null) return null;
    const next = sum + value;
    return Number.isFinite(next) ? next : null;
  }, 0);
}

function date(value: unknown): string | null {
  const parsed = text(value);
  return parsed && Number.isFinite(Date.parse(parsed)) ? parsed : null;
}

function tenantId(value: unknown): number | null {
  const parsed =
    typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  return typeof parsed === "number" &&
    Number.isSafeInteger(parsed) &&
    parsed > 0
    ? parsed
    : null;
}

export function InvoiceFilterBox({
  filters,
  handleStatusChange,
  handleBillingMonthChange,
}: {
  filters: InvoiceFilters;
  handleStatusChange: (value: string) => void;
  handleBillingMonthChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col items-end sm:flex-row sm:justify-end gap-4 mb-6">
      <label className="flex flex-col gap-1 text-sm">
        Billing month
        <input
          type="month"
          value={filters.billing_month ?? ""}
          onChange={(e) => handleBillingMonthChange(e.target.value)}
          className="rounded-md border px-3 py-2 text-sm"
        />
      </label>
      <select
        aria-label="Invoice status"
        value={filters.status ?? ""}
        onChange={(e) => handleStatusChange(e.target.value)}
        className="rounded-md border pl-3 pr-8 py-2 text-sm"
      >
        <option value="">All</option>
        <option value="unpaid">Unpaid</option>
        <option value="overdue">Overdue</option>
        <option value="paid">Paid</option>
      </select>
    </div>
  );
}

function InvoiceCell({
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

export default function InvoiceTable({
  invoices,
  mobileCards = false,
  onDeleted,
}: InvoiceTableProps) {
  const navigate = useNavigate();
  const removeInvoice = useInvoicesRemove();
  const totals = [
    {
      label: "Total Amount:",
      value: sumAmounts(invoices.data, "total"),
    },
    {
      label: "Total Electricity Amount:",
      value: sumAmounts(invoices.data, "electricityAmount"),
    },
    {
      label: "Total Water Amount",
      value: sumAmounts(invoices.data, "waterAmount"),
    },
  ];

  const deleteInvoice = (invoiceNumber: string) => {
    if (
      !window.confirm(
        `Are you sure you want to delete Invoice #${invoiceNumber}?`,
      )
    )
      return;
    removeInvoice.mutate(invoiceNumber, {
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
      <caption
        className={`${mobileCards ? "block md:table-caption " : ""}caption-top pb-4 text-left`}
      >
        <span className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {totals.map(({ label, value }) => {
            const lowerLabel = label.toLowerCase();
            const isPaid =
              lowerLabel.includes("paid") && !lowerLabel.includes("unpaid");
            const isUnpaid =
              lowerLabel.includes("unpaid") ||
              lowerLabel.includes("overdue") ||
              lowerLabel.includes("balance");

            const accentBorder = isPaid
              ? "border-l-4 border-l-emerald-500"
              : isUnpaid
                ? "border-l-4 border-l-rose-500"
                : "border-l-4 border-l-indigo-500";

            const valueColor =
              value === null
                ? "text-sm font-medium text-slate-400"
                : isPaid
                  ? "text-xl font-bold text-emerald-700"
                  : isUnpaid
                    ? "text-xl font-bold text-rose-700"
                    : "text-xl font-bold text-slate-900";

            return (
              <span
                key={label}
                className={`flex flex-col justify-between gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-3.5 shadow-sm transition-shadow hover:shadow-md ${accentBorder}`}
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {label}
                </span>
                <span className={`tabular-nums ${valueColor}`}>
                  {value === null ? "Not available" : formatCurrency(value)}
                </span>
              </span>
            );
          })}
        </span>
      </caption>

      <thead
        className={`${mobileCards ? "hidden md:table-header-group " : ""}bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500`}
      >
        <tr>
          <th scope="col" className="px-6 py-3.5">
            Invoice #
          </th>
          <th scope="col" className="px-6 py-3.5">
            Tenant
          </th>
          <th scope="col" className="px-6 py-3.5">
            Billing Month
          </th>
          <th scope="col" className="px-6 py-3.5">
            Amount
          </th>
          <th scope="col" className="px-6 py-3.5">
            Prev Date
          </th>
          <th scope="col" className="px-6 py-3.5">
            Prev Reading
          </th>
          <th scope="col" className="px-6 py-3.5">
            Curr Date
          </th>
          <th scope="col" className="px-6 py-3.5">
            Curr Reading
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
        {invoices.data.map((invoice) => {
          const id: unknown = invoice.id;
          if (
            !(
              (typeof id === "number" && Number.isSafeInteger(id)) ||
              (typeof id === "string" && id.trim())
            )
          ) {
            throw new Error("Invalid invoice identifier.");
          }
          const invoiceNumber = text(invoice.invoiceNumber);
          const invoiceTenantId =
            tenantId(invoice.tenantId) ?? tenantId(invoice.tenant?.id);
          const total = amount(invoice.total);
          const prevDate = date(invoice.prevDate);
          const currDate = date(invoice.currDate);
          const invoicePath =
            invoiceNumber && invoiceTenantId
              ? `/tenants/${invoiceTenantId}/invoices/${encodeURIComponent(invoiceNumber)}`
              : null;
          const statusBackground =
            invoice.status === "paid" ? "bg-green-50" : "bg-red-50";
          return (
            <tr
              key={id}
              role={mobileCards ? "row" : undefined}
              className={
                mobileCards
                  ? `block rounded-xl border border-slate-200 ${statusBackground} shadow-sm md:table-row md:rounded-none md:border-0 md:shadow-none md:hover:bg-slate-50/70`
                  : `${statusBackground} hover:bg-slate-50/70 transition-colors duration-150`
              }
            >
              <InvoiceCell
                label="Invoice #"
                mobileCards={mobileCards}
                hideOnMobile
              >
                {invoiceNumber ?? "Not available"}
              </InvoiceCell>

              {/* Mobile View (< md) */}
              <td
                role="cell"
                className="flex items-center justify-between gap-3 rounded-t-lg bg-slate-800 px-4 py-2.5 text-right text-white md:hidden"
              >
                <span className="text-xs font-medium uppercase text-slate-300">
                  Name
                </span>

                <div className="flex min-w-0 items-center gap-2.5">
                  {invoice.tenant?.avatarUrl ? (
                    <img
                      src={invoice.tenant?.avatarUrl}
                      alt={invoice.tenant?.name}
                      className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-white/20"
                    />
                  ) : (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold uppercase text-white">
                      {invoice.tenant?.name?.charAt(0) ?? "T"}
                    </div>
                  )}
                  <span className="min-w-0 break-words text-base font-bold">
                    {invoice.tenant?.name}
                  </span>
                </div>
              </td>

              {/* Desktop View (>= md) */}
              <td
                role="cell"
                className="hidden whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900 md:table-cell"
              >
                <div className="flex items-center gap-3">
                  {invoice.tenant?.avatarUrl ? (
                    <img
                      src={invoice.tenant?.avatarUrl}
                      alt={invoice.tenant?.name}
                      className="h-9 w-9 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold uppercase text-indigo-700">
                      {invoice.tenant?.name?.charAt(0) ?? "T"}
                    </div>
                  )}
                  <span>{invoice.tenant?.name}</span>
                </div>
              </td>

              <InvoiceCell label="Billing Month" mobileCards={mobileCards}>
                {text(invoice.billingMonth) ?? "Not available"}
              </InvoiceCell>
              <InvoiceCell label="Total Amount" mobileCards={mobileCards}>
                {total === null ? "Not available" : formatCurrency(total)}
              </InvoiceCell>
              <InvoiceCell
                label="Prev Date"
                mobileCards={mobileCards}
                hideOnMobile
              >
                {prevDate ? (
                  <FormatTimestamp timestamp={prevDate} />
                ) : (
                  "Not available"
                )}
              </InvoiceCell>
              <InvoiceCell
                label="Prev Reading"
                mobileCards={mobileCards}
                hideOnMobile
              >
                {amount(invoice.prevReading) ?? "Not available"}
              </InvoiceCell>
              <InvoiceCell
                label="Curr Date"
                mobileCards={mobileCards}
                hideOnMobile
              >
                {currDate ? (
                  <FormatTimestamp timestamp={currDate} />
                ) : (
                  "Not available"
                )}
              </InvoiceCell>
              <InvoiceCell
                label="Curr Reading"
                mobileCards={mobileCards}
                hideOnMobile
              >
                {amount(invoice.currReading) ?? "Not available"}
              </InvoiceCell>
              <InvoiceCell label="Status" mobileCards={mobileCards}>
                {text(invoice.status) ? (
                  <span
                    className={`px-2 py-1 rounded ${
                      invoice.status === "paid"
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {text(invoice.status.toUpperCase())}
                  </span>
                ) : (
                  "Not available"
                )}
              </InvoiceCell>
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
                    disabled={!invoicePath}
                    title={
                      !invoicePath
                        ? "Invoice number or tenant is unavailable"
                        : "Send SMS Reminder"
                    }
                    aria-label="Send SMS Reminder"
                    onClick={() => {
                      if (invoicePath) navigate(invoicePath);
                    }}
                    className={`${
                      mobileCards
                        ? "min-h-11 min-w-11 md:min-h-0 md:min-w-0 "
                        : ""
                    }inline-flex items-center justify-center rounded-md p-2 text-indigo-600 transition-colors hover:bg-indigo-50 hover:text-indigo-900 disabled:pointer-events-none disabled:opacity-50`}
                  >
                    <MessageSquare className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    disabled={!invoicePath}
                    title={
                      !invoicePath
                        ? "Invoice number or tenant is unavailable"
                        : "Edit Invoice"
                    }
                    aria-label="Edit Invoice"
                    onClick={() => {
                      if (invoicePath) navigate(`${invoicePath}/edit`);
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
                    disabled={!invoiceNumber}
                    title={
                      !invoiceNumber
                        ? "Invoice number is unavailable"
                        : "Delete Invoice"
                    }
                    aria-label="Delete Invoice"
                    onClick={() => {
                      if (invoiceNumber) deleteInvoice(invoiceNumber);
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

                {!invoicePath && (
                  <p className="mt-1 text-xs text-slate-500">
                    Invoice number or tenant is unavailable.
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
