import type { InvoiceDTO } from "./interfaces/invoice";
import { useNavigate } from "react-router-dom";
import FormatTimestamp from "./FormatTimestamp";
import { formatCurrency } from "./FormatCurrency";
import { widgetColors, type WidgetColor } from "./widgetColors";

interface InvoiceWidgetProps {
  invoices: InvoiceDTO[];
  title: string;
  color: WidgetColor;
}

export default function InvoiceWidget({
  invoices,
  title,
  color,
}: InvoiceWidgetProps) {
  const colors = widgetColors[color];
  const headingStyle = `text-2xl sm:text-3xl font-bold tracking-tight text-red-50 mb-2 border-b-1 ${colors.border} pb-2`;
  const tableStyle = `block w-full text-left md:table md:border-collapse ${colors.text}`;
  const wrapperStyle = `${colors.background} flex-1 rounded-md p-6`;

  const navigation = useNavigate();

  return (
    <>
      <div className={wrapperStyle}>
        <h1 className={headingStyle}>{title}</h1>
        {invoices.length > 0 ? (
          <table role="table" className={tableStyle}>
            <thead className="hidden md:table-header-group">
              <tr>
                <th>Invoice #</th>
                <th>Tenant</th>
                <th>Amount</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody role="rowgroup" className="block space-y-3 md:table-row-group md:space-y-0">
              {invoices.map((invoice) => (
                <tr key={invoice.id} role="row" className="flex flex-col gap-1 rounded-lg border border-white/30 bg-black/10 p-3 md:table-row md:border-0 md:bg-transparent md:p-0">
                  <td role="cell" className="break-words text-base font-bold md:hidden">
                    <span className="sr-only">Tenant: </span>
                    {invoice.tenant?.name ?? "Not available"}
                  </td>
                  <td role="cell" className="flex items-center justify-between gap-3 md:table-cell">
                    <span className="md:hidden">Invoice #</span>
                    <button
                      type="button"
                      className="min-h-11 cursor-pointer text-right underline md:min-h-0 md:text-left md:no-underline"
                      onClick={() => {
                        navigation(
                          `/tenants/${invoice.tenant_id}/invoices/${invoice.invoice_number}`,
                        );
                      }}
                    >
                      {invoice.invoice_number}
                    </button>
                  </td>
                  <td role="cell" className="hidden md:table-cell">
                    {invoice.tenant?.name ?? "Not available"}
                  </td>
                  <td role="cell" className="flex justify-between gap-3 md:table-cell">
                    <span className="md:hidden">Amount</span>
                    {formatCurrency(invoice.total)}
                  </td>
                  <td role="cell" className="flex justify-between gap-3 md:table-cell">
                    <span className="md:hidden">Due</span>
                    <FormatTimestamp timestamp={invoice.curr_date} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className={`text-center ${colors.text}`}>No Invoices</p>
        )}
      </div>
    </>
  );
}
