import { useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { formatCurrency } from "./FormatCurrency";
import FormatTimestamp from "./FormatTimestamp";
import { mapInvoiceRow, type InvoiceRow } from "./invoicePage.ts";
import type {
  Invoice,
  PaginatedInvoices,
  InvoiceFilters,
} from "./interfaces/invoice";
import { useInvoicesRemove } from "./useInvoices";

interface InvoiceTableProps {
  invoices: PaginatedInvoices<Invoice | InvoiceRow>;
  showTenantDetails?: boolean;
  mobileCards?: boolean;
  onDeleted?: () => void;
}

export function InvoiceFilterBox({
  filters,
  handleStatusChange,
}: {
  filters: InvoiceFilters;
  handleStatusChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col items-end sm:flex-row sm:justify-end gap-4 mb-6">
      <select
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
  showTenantDetails = false,
  mobileCards = false,
  onDeleted,
}: InvoiceTableProps) {
  const navigate = useNavigate();
  const removeInvoice = useInvoicesRemove();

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
      <thead
        className={`${mobileCards ? "hidden md:table-header-group " : ""}bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500`}
      >
        <tr>
          <th scope="col" className="px-6 py-3.5">
            Invoice #
          </th>
          {showTenantDetails && (
            <th scope="col" className="px-6 py-3.5">
              Tenant
            </th>
          )}
          <th scope="col" className="px-6 py-3.5">
            Billing Month
          </th>
          <th scope="col" className="px-6 py-3.5">
            Total Amount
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
        {invoices.data.map((item) => {
          const invoice =
            "billingPeriod" in item
              ? item
              : mapInvoiceRow({
                  id: item.id,
                  invoice_number: item.invoiceNumber,
                  tenant_id: item.tenantId,
                  tenant: item.tenant,
                  billing_month: item.billingMonth,
                  total: item.total,
                  prev_date: item.prevDate,
                  prev_reading: item.prevReading,
                  curr_date: item.currDate,
                  curr_reading: item.currReading,
                  status: item.status,
                });
          const { invoiceNumber, tenantId } = invoice;
          const invoicePath =
            invoiceNumber && tenantId
              ? `/tenants/${tenantId}/invoices/${encodeURIComponent(invoiceNumber)}`
              : null;
          return (
            <tr
              key={invoice.id}
              role={mobileCards ? "row" : undefined}
              className={
                mobileCards
                  ? "block rounded-xl border border-slate-200 bg-white shadow-sm md:table-row md:rounded-none md:border-0 md:shadow-none md:hover:bg-slate-50/70"
                  : "hover:bg-slate-50/70 transition-colors duration-150"
              }
            >
              <InvoiceCell
                label="Invoice #"
                mobileCards={mobileCards}
                hideOnMobile
              >
                {invoiceNumber ?? "Not available"}
              </InvoiceCell>
              {(showTenantDetails || mobileCards) && (
                <InvoiceCell
                  label="Tenant"
                  mobileCards={mobileCards}
                  hideOnDesktop={!showTenantDetails}
                  emphasize
                >
                  {invoice.tenantName ?? "Not available"}
                </InvoiceCell>
              )}
              <InvoiceCell label="Billing Month" mobileCards={mobileCards}>
                {invoice.billingPeriod ?? "Not available"}
              </InvoiceCell>
              <InvoiceCell label="Total Amount" mobileCards={mobileCards}>
                {invoice.totalAmount === null
                  ? "Not available"
                  : formatCurrency(invoice.totalAmount)}
              </InvoiceCell>
              <InvoiceCell
                label="Prev Date"
                mobileCards={mobileCards}
                hideOnMobile
              >
                {invoice.previousDate ? (
                  <FormatTimestamp timestamp={invoice.previousDate} />
                ) : (
                  "Not available"
                )}
              </InvoiceCell>
              <InvoiceCell
                label="Prev Reading"
                mobileCards={mobileCards}
                hideOnMobile
              >
                {invoice.previousReading ?? "Not available"}
              </InvoiceCell>
              <InvoiceCell
                label="Curr Date"
                mobileCards={mobileCards}
                hideOnMobile
              >
                {invoice.currentDate ? (
                  <FormatTimestamp timestamp={invoice.currentDate} />
                ) : (
                  "Not available"
                )}
              </InvoiceCell>
              <InvoiceCell
                label="Curr Reading"
                mobileCards={mobileCards}
                hideOnMobile
              >
                {invoice.currentReading ?? "Not available"}
              </InvoiceCell>
              <InvoiceCell label="Status" mobileCards={mobileCards}>
                {invoice.paymentStatus ?? "Not available"}
              </InvoiceCell>
              <td
                role={mobileCards ? "cell" : undefined}
                className={
                  mobileCards
                    ? "border-t border-slate-100 px-4 text-right md:border-0 md:px-6 md:py-4"
                    : "px-6 py-4 text-right"
                }
              >
                <button
                  type="button"
                  disabled={!invoicePath}
                  title={
                    !invoicePath
                      ? "Invoice number or tenant is unavailable"
                      : undefined
                  }
                  onClick={() => {
                    if (invoicePath) navigate(invoicePath);
                  }}
                  className={`${mobileCards ? "min-h-11 px-2 md:min-h-0 md:px-0 " : ""}text-sm font-semibold text-indigo-600 hover:text-indigo-900 disabled:opacity-50`}
                >
                  SMS
                </button>
                <button
                  type="button"
                  disabled={!invoicePath}
                  title={
                    !invoicePath
                      ? "Invoice number or tenant is unavailable"
                      : undefined
                  }
                  onClick={() => {
                    if (invoicePath) navigate(`${invoicePath}/edit`);
                  }}
                  className={`${mobileCards ? "min-h-11 md:min-h-0 " : ""}px-2 text-sm font-semibold text-indigo-600 hover:text-indigo-900 disabled:opacity-50`}
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={!invoiceNumber}
                  title={
                    !invoiceNumber ? "Invoice number is unavailable" : undefined
                  }
                  onClick={() => {
                    if (invoiceNumber) deleteInvoice(invoiceNumber);
                  }}
                  className={`${mobileCards ? "min-h-11 md:min-h-0 " : ""}px-2 text-sm font-semibold text-indigo-600 hover:text-indigo-900 disabled:opacity-50`}
                >
                  Delete
                </button>
                {!invoicePath && (
                  <p className="text-xs text-slate-500">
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
