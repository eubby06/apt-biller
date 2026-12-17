import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { InvoiceFormData } from "./types";
import { useInvoicesUpdate, useInvoicesById } from "./useInvoices";
import InvoiceForm from "./InvoiceForm";
import { toast } from "sonner";

export default function InvoicesId() {
  const navigate = useNavigate();
  const updateInvoice = useInvoicesUpdate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { invoiceNumber = "" } = useParams<{ invoiceNumber: string }>();

  const {
    data: invoice,
    isLoading,
    isError,
    error,
  } = useInvoicesById(invoiceNumber);

  if (isLoading) return <div>Loading invoice...</div>;
  if (isError)
    return <div role="alert">Error loading tenant: {error.message}</div>;
  if (!invoice) return <div role="alert">Tenant not found.</div>;

  const initialData: InvoiceFormData = {
    id: invoice.id,
    billing_month: invoice.billingMonth,
    invoice_number: invoice.invoiceNumber,
    tenant_id: invoice.tenantId,
    prev_date: invoice.prevDate,
    prev_reading: invoice.prevReading,
    curr_date: invoice.currDate,
    curr_reading: invoice.currReading,
    status: invoice.status,
  };

  const handleSubmit = (payload: InvoiceFormData) => {
    setIsSubmitting(true);

    updateInvoice.mutate(payload, {
      onSuccess: () => {
        toast.success("Invoice updated successfully.");
        navigate(`/tenants/${payload.tenant_id}/invoices`);
        setIsSubmitting(false);
      },
      onError: (error) => {
        const message =
          error instanceof Error
            ? error.message
            : "Failed to update this tenant.";

        toast.error(message);
      },
    });
  };

  return (
    <>
      <div className="flex items-center justify-between pb-3">
        <h1 className="text-3xl">Updating Invoice</h1>
      </div>

      <InvoiceForm
        initialData={initialData}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        submitLabel="Update"
      />
    </>
  );
}
