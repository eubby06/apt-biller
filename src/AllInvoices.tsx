import { useSearchParams } from "react-router-dom";
import InvoicePagination, { useInvoicePagination } from "./InvoicePagination";
import InvoiceTable from "./InvoiceTable";
import { parseInvoicePage } from "./invoicePage.ts";
import { useAllInvoices } from "./useInvoices";

export default function AllInvoices() {
  const [searchParams] = useSearchParams();
  const page = parseInvoicePage(searchParams);
  const { data, isLoading, isError, refetch } = useAllInvoices(page);
  const { navigate } = useInvoicePagination(data?.lastPage);

  if (isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Unable to load invoices.</p>
        <button type="button" onClick={() => { void refetch(); }} className="rounded bg-indigo-600 px-4 py-2 text-white">
          Retry
        </button>
      </div>
    );
  }
  if (isLoading || !data || data.currentPage !== page || page > data.lastPage) {
    return <p role="status">Loading invoices...</p>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl">All Invoices</h1>
      {data.total === 0 ? (
        <p>No invoices found.</p>
      ) : (
        <>
          <InvoiceTable invoices={data.items} showTenantDetails mobileCards />
          <InvoicePagination page={page} lastPage={data.lastPage} navigate={navigate} />
        </>
      )}
    </div>
  );
}
