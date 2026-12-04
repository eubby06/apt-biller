import type { Invoice } from "./types";
import { useNavigate } from "react-router-dom";
import FormatTimestamp from "./FormatTimestamp";
import { formatCurrency } from "./FormatCurrency";
import { widgetColors, type WidgetColor } from "./widgetColors";

interface InvoiceWidgetProps {
  invoices: Invoice[];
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
  const tableStyle = `w-full text-left border-collapse ${colors.text}`;
  const wrapperStyle = `${colors.background} flex-1 rounded-md p-6`;

  const navigation = useNavigate();

  return (
    <>
      <div className={wrapperStyle}>
        <h1 className={headingStyle}>{title}</h1>
        {invoices.length > 0 ? (
          <table className={tableStyle}>
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Tenant</th>
                <th>Amount</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice: Invoice) => (
                <tr key={invoice.id}>
                  <td>
                    <a
                      className="cursor-pointer"
                      onClick={() => {
                        navigation(
                          `/tenants/${invoice.tenant?.id}/invoices/${invoice.invoice_number}`,
                        );
                      }}
                    >
                      {invoice.invoice_number}
                    </a>
                  </td>
                  <td>{invoice.tenant?.name}</td>
                  <td>{formatCurrency(invoice.total)}</td>
                  <td>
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
