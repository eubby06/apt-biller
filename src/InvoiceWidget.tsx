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
                <th>Tenant</th>
                <th>Invoice #</th>
                <th>Amount</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody
              role="rowgroup"
              className="block space-y-3 md:table-row-group md:space-y-0"
            >
              {invoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  role="row"
                  className="flex flex-col gap-1 rounded-lg border border-white/30 bg-black/10 p-3 md:table-row md:border-0 md:bg-transparent md:p-0"
                >
                  {/* Mobile View (< md) */}
                  <td
                    role="cell"
                    className="flex items-center justify-between gap-3 rounded-t-lg py-2.5 text-right text-white md:hidden"
                  >
                    <span className="text-xs font-medium uppercase text-slate-300">
                      Name
                    </span>

                    <div className="flex min-w-0 items-center gap-2.5">
                      {invoice.tenant?.avatar_url ? (
                        <img
                          src={invoice.tenant?.avatar_url}
                          alt={invoice.tenant?.name}
                          className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-white/20"
                        />
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold uppercase text-white">
                          {invoice.tenant?.name?.charAt(0) ?? "T"}
                        </div>
                      )}
                      <span className="min-w-0 break-words text-base font-bold">
                        {invoice.tenant?.name}
                      </span>
                    </div>
                  </td>

                  {/* Desktop View (>= md) */}
                  <td
                    role="cell"
                    className="hidden whitespace-nowrap py-4 text-sm font-medium text-gray-900 md:table-cell"
                  >
                    <div className="flex items-center gap-3">
                      {invoice.tenant?.avatar_url ? (
                        <img
                          src={invoice.tenant?.avatar_url}
                          alt={invoice.tenant?.name}
                          className="h-9 w-9 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold uppercase text-indigo-700">
                          {invoice.tenant?.name?.charAt(0) ?? "T"}
                        </div>
                      )}
                      <span>{invoice.tenant?.name}</span>
                    </div>
                  </td>
                  <td
                    role="cell"
                    className="flex items-center justify-between gap-3 md:table-cell"
                  >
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
                  <td
                    role="cell"
                    className="flex justify-between gap-3 md:table-cell"
                  >
                    <span className="md:hidden">Amount</span>
                    {formatCurrency(invoice.total)}
                  </td>
                  <td
                    role="cell"
                    className="flex justify-between gap-3 md:table-cell"
                  >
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
