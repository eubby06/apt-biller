import React from "react";
import Button from "./Button";
import { useNavigate, useParams } from "react-router-dom";
import { useInvoicesByTenantId, useInvoicesRemove } from "./useInvoices";
import type { Invoice } from "./types";
import FormatTimestamp from "./FormatTimestamp";
import { toast } from "sonner";

const App: React.FC = () => {
  const navigation = useNavigate();
  const removeInvoice = useInvoicesRemove();
  const { tenantId } = useParams<{ tenantId: string }>();
  const newInvoice = () => {
    navigation(`/tenants/${tenantId}/invoices/create`);
  };

  const editInvoice = (invoiceNumber: string) => {
    navigation(`/tenants/${tenantId}/invoices/${invoiceNumber}`);
  };

  const deleteInvoice = (invoiceNumber: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete Invoice #${invoiceNumber}?`,
    );

    if (confirmed) {
      removeInvoice.mutate(invoiceNumber, {
        onSuccess: () => {
          toast.success("Invoice deleted successfully.");
          navigation(`/tenants/${tenantId}/invoices`);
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

  const {
    data: invoices,
    isLoading,
    isError,
    error,
  } = useInvoicesByTenantId(Number(tenantId));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading invoices...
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

  if (!invoices) {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-500">
        No invoices found.
      </div>
    );
  }
  return (
    <>
      <div className="flex items-center justify-between pb-3">
        <div>
          <h1 className="text-3xl">Invoices</h1>
        </div>

        <Button onClick={newInvoice} variant="primary">
          New Invoice
        </Button>
      </div>

      <div className="w-full mx-auto p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
        {/* 1. Responsive Scroll Container */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-max border-collapse bg-white text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-6 py-3.5">
                  Invoice #
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Billing MOnth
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
            <tbody className="divide-y divide-slate-100">
              {invoices?.map((invoice: Invoice) => (
                <tr
                  key={invoice.invoice_number}
                  className="hover:bg-slate-50/70 transition-colors duration-150 cursor-pointer"
                >
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {invoice.invoice_number}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {invoice.billing_month}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    <FormatTimestamp timestamp={invoice.prev_date} />
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {invoice.prev_reading}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    <FormatTimestamp timestamp={invoice.curr_date} />
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {invoice.curr_reading}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {invoice.status}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => editInvoice(invoice.invoice_number)}
                      className="text-sm font-semibold text-indigo-600 hover:text-indigo-900 transition-colors"
                    >
                      SMS
                    </button>
                    <button
                      onClick={() => {
                        navigation(
                          `/tenants/${invoice.tenant?.id}/invoices/${invoice.invoice_number}/edit`,
                        );
                      }}
                      className="px-2 text-sm font-semibold text-indigo-600 hover:text-indigo-900 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteInvoice(invoice.invoice_number)}
                      className="px-2 text-sm font-semibold text-indigo-600 hover:text-indigo-900 transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default App;
