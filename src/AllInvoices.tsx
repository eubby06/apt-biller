import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import InvoicePagination from "./InvoicePagination";
import { useInvoicePagination } from "./useInvoicePagination";
import InvoiceTable, { InvoiceFilterBox } from "./InvoiceTable";
import { useAllInvoices } from "./useInvoices";
import type { InvoiceFilters } from "./interfaces/invoice";
import { parseInvoicePage } from "./invoicePage.ts";

export default function AllInvoices() {
  const [searchParams] = useSearchParams();
  const page = parseInvoicePage(searchParams);
  const [filters, setFilters] = useState<InvoiceFilters>({});
  const { data, isLoading, isError, isPlaceholderData, refetch } =
    useAllInvoices(page, filters);
  const { navigate } = useInvoicePagination(
    isPlaceholderData ? undefined : data?.lastPage,
  );

  const handleStatusChange = (status: string) => {
    navigate(1); // Always reset to page 1 when filters change
    setFilters((prev) => ({
      ...prev,
      status: (status || null) as InvoiceFilters["status"],
    }));
  };

  const handleBillingMonthChange = (billingMonth: string) => {
    navigate(1);
    setFilters((prev) => ({
      ...prev,
      billing_month: billingMonth || null,
    }));
  };

  if (isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Unable to load invoices.</p>
        <button
          type="button"
          onClick={() => {
            void refetch();
          }}
          className="rounded bg-indigo-600 px-4 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }
  if (
    isLoading ||
    !data ||
    isPlaceholderData ||
    data.currentPage !== page ||
    page > data.lastPage
  ) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl">All Invoices</h1>
      <div className="w-full mx-auto md:p-6 md:bg-white md:border md:border-slate-200 md:rounded-xl md:shadow-sm">
        <div className="md:overflow-x-auto">
          <InvoiceFilterBox
            filters={filters}
            handleStatusChange={handleStatusChange}
            handleBillingMonthChange={handleBillingMonthChange}
          />
          {data.total === 0 ? (
            <p>No invoices found.</p>
          ) : (
            <>
              <InvoiceTable invoices={data} mobileCards />
              <InvoicePagination invoices={data} navigate={navigate} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
