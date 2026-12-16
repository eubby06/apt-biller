import Button from "./Button";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTenantInvoicePage } from "./useInvoices";
import { parseInvoicePage } from "./invoicePage.ts";
import InvoicePagination, { useInvoicePagination } from "./InvoicePagination";
import InvoiceTable from "./InvoiceTable";

export default function Invoices() {
  const navigation = useNavigate();
  const { tenantId } = useParams<{ tenantId: string }>();
  const [searchParams] = useSearchParams();
  const page = parseInvoicePage(searchParams);
  const { data, isLoading, isError, refetch } = useTenantInvoicePage(Number(tenantId), page);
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
      <div className="flex items-center justify-between pb-3">
        <h1 className="text-3xl">Invoices</h1>
        <Button onClick={() => navigation(`/tenants/${tenantId}/invoices/create`)} variant="primary">
          New Invoice
        </Button>
      </div>
      {data.total === 0 ? <p>No invoices found.</p> : (
        <>
          <InvoiceTable invoices={data.items} mobileCards />
          <InvoicePagination page={page} lastPage={data.lastPage} navigate={navigate} />
        </>
      )}
    </div>
  );
}
