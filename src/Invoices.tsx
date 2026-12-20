import { useState } from "react";
import Button from "./Button";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAllInvoices } from "./useInvoices";
import type { InvoiceFilters } from "./interfaces/invoice";
import { parseInvoicePage } from "./invoicePage.ts";
import InvoicePagination from "./InvoicePagination";
import { useInvoicePagination } from "./useInvoicePagination";
import InvoiceTable, { InvoiceFilterBox } from "./InvoiceTable";

export default function Invoices() {
  const navigation = useNavigate();
  const { tenantId } = useParams<{ tenantId: string }>();
  const [searchParams] = useSearchParams();
  const page = parseInvoicePage(searchParams);
  const [filters, setFilters] = useState<InvoiceFilters>({
    tenant_id: Number(tenantId),
  });
  const { data, isLoading, isError, isPlaceholderData, refetch } =
    useAllInvoices(page, filters);
  const { navigate } = useInvoicePagination(data?.lastPage);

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
      <div className="flex items-center justify-between pb-3">
        <h1 className="text-3xl">Invoices</h1>
        <Button
          onClick={() => navigation(`/tenants/${tenantId}/invoices/create`)}
          variant="primary"
        >
          New Invoice
        </Button>
      </div>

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
