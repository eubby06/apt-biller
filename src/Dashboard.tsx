import React from "react";
import { useInvoicesByStatus } from "./useInvoices";
import { useTenants } from "./useTenants";
import InvoiceWidget from "./InvoiceWidget";
import TenantWidget from "./TenantWidget";

const App: React.FC = () => {
  const {
    data: paidInvoices,
    isLoading: isPaidLoading,
    isError: isPaidError,
    error: paidError,
  } = useInvoicesByStatus({ params: { status: "paid" } });
  const {
    data: dueSoonInvoices,
    isLoading: isDueSoonLoading,
    isError: isDueSoonError,
    error: dueSoonError,
  } = useTenants({ params: { status: "due_soon" } });
  const {
    data: unpaidInvoices,
    isLoading: isUnpaidLoading,
    isError: isUnpaidError,
    error: unpaidError,
  } = useInvoicesByStatus({ params: { status: "unpaid" } });

  const isLoading = isPaidLoading || isDueSoonLoading || isUnpaidLoading;
  const isError = isPaidError || isDueSoonError || isUnpaidError;
  const error = paidError || dueSoonError || unpaidError;

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gray-500">
        Loading invoices...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-red-600">
        Error: {error?.message}
      </div>
    );
  }

  if (!paidInvoices && !dueSoonInvoices && !unpaidInvoices) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gray-500">
        No invoices found.
      </div>
    );
  }
  return (
    <>
      <div className="flex flex-col md:flex-row gap-4">
        <InvoiceWidget
          title="Recently Paid Invoice"
          color="green"
          invoices={paidInvoices ?? []}
        />
        <TenantWidget
          title="For Invoicing"
          color="orange"
          tenants={dueSoonInvoices ?? []}
        />
        <InvoiceWidget
          title="Waiting for Payment"
          color="red"
          invoices={unpaidInvoices ?? []}
        />
      </div>
    </>
  );
};

export default App;
