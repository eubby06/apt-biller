import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { formatCurrency } from "./FormatCurrency";
import FormatTimestamp from "./FormatTimestamp";
import type { InvoiceRow } from "./invoicePage.ts";
import { useInvoicesRemove } from "./useInvoices";

interface InvoiceTableProps {
  invoices: InvoiceRow[];
  showTenantDetails?: boolean;
  onDeleted?: () => void;
}

export default function InvoiceTable({
  invoices,
  showTenantDetails = false,
  onDeleted,
}: InvoiceTableProps) {
  const navigate = useNavigate();
  const removeInvoice = useInvoicesRemove();

  const deleteInvoice = (invoiceNumber: string) => {
    if (!window.confirm(`Are you sure you want to delete Invoice #${invoiceNumber}?`)) return;
    removeInvoice.mutate(invoiceNumber, {
      onSuccess: () => {
        toast.success("Invoice deleted successfully.");
        onDeleted?.();
      },
      onError: (error) => {
        toast.error(error instanceof Error ? error.message : "Failed to delete this invoice.");
      },
    });
  };

  return (
    <div className="w-full mx-auto p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-max border-collapse bg-white text-left text-sm text-slate-600">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-6 py-3.5">Invoice #</th>
              {showTenantDetails && <th scope="col" className="px-6 py-3.5">Tenant</th>}
              <th scope="col" className="px-6 py-3.5">Billing Month</th>
              <th scope="col" className="px-6 py-3.5">Total Amount</th>
              <th scope="col" className="px-6 py-3.5">Prev Date</th>
              <th scope="col" className="px-6 py-3.5">Prev Reading</th>
              <th scope="col" className="px-6 py-3.5">Curr Date</th>
              <th scope="col" className="px-6 py-3.5">Curr Reading</th>
              <th scope="col" className="px-6 py-3.5">Status</th>
              <th scope="col" className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.map((invoice) => {
              const { invoiceNumber, tenantId } = invoice;
              const invoicePath = invoiceNumber && tenantId
                ? `/tenants/${tenantId}/invoices/${encodeURIComponent(invoiceNumber)}`
                : null;
              return (
                <tr key={invoice.id} className="hover:bg-slate-50/70 transition-colors duration-150">
                  <td className="px-6 py-4 font-semibold text-slate-900">{invoiceNumber ?? "Not available"}</td>
                  {showTenantDetails && <td className="px-6 py-4 font-semibold text-slate-900">{invoice.tenantName ?? "Not available"}</td>}
                  <td className="px-6 py-4 font-semibold text-slate-900">{invoice.billingPeriod ?? "Not available"}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{invoice.totalAmount === null ? "Not available" : formatCurrency(invoice.totalAmount)}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{invoice.previousDate ? <FormatTimestamp timestamp={invoice.previousDate} /> : "Not available"}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{invoice.previousReading ?? "Not available"}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{invoice.currentDate ? <FormatTimestamp timestamp={invoice.currentDate} /> : "Not available"}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{invoice.currentReading ?? "Not available"}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{invoice.paymentStatus ?? "Not available"}</td>
                  <td className="px-6 py-4 text-right">
                    <button type="button" disabled={!invoicePath} title={!invoicePath ? "Invoice number or tenant is unavailable" : undefined} onClick={() => { if (invoicePath) navigate(invoicePath); }} className="text-sm font-semibold text-indigo-600 hover:text-indigo-900 disabled:opacity-50">SMS</button>
                    <button type="button" disabled={!invoicePath} title={!invoicePath ? "Invoice number or tenant is unavailable" : undefined} onClick={() => { if (invoicePath) navigate(`${invoicePath}/edit`); }} className="px-2 text-sm font-semibold text-indigo-600 hover:text-indigo-900 disabled:opacity-50">Edit</button>
                    <button type="button" disabled={!invoiceNumber} title={!invoiceNumber ? "Invoice number is unavailable" : undefined} onClick={() => { if (invoiceNumber) deleteInvoice(invoiceNumber); }} className="px-2 text-sm font-semibold text-indigo-600 hover:text-indigo-900 disabled:opacity-50">Delete</button>
                    {!invoicePath && <p className="text-xs text-slate-500">Invoice number or tenant is unavailable.</p>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
