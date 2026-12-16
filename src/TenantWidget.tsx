import type { Tenant } from "./types";
import { useNavigate } from "react-router-dom";
import { getDueDate } from "./dueDate";
import { widgetColors, type WidgetColor } from "./widgetColors";

interface TenantWidgetProps {
  tenants: Tenant[];
  title: string;
  color: WidgetColor;
}

export default function TenantWidget({
  tenants,
  title,
  color,
}: TenantWidgetProps) {
  const colors = widgetColors[color];
  const headingStyle = `text-2xl sm:text-3xl font-bold tracking-tight text-red-50 mb-2 border-b-1 ${colors.border} pb-2`;
  const tableStyle = `block w-full text-left md:table md:border-collapse ${colors.text}`;
  const wrapperStyle = `${colors.background} flex-1 rounded-md p-6`;

  const navigation = useNavigate();

  return (
    <>
      <div className={wrapperStyle}>
        <h1 className={headingStyle}>{title}</h1>
        {tenants.length > 0 ? (
          <table role="table" className={tableStyle}>
            <thead className="hidden md:table-header-group">
              <tr>
                <th>Tenant</th>
                <th>Due on</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody role="rowgroup" className="block space-y-3 md:table-row-group md:space-y-0">
              {tenants.map((tenant: Tenant) => (
                <tr key={tenant.id} role="row" className="flex flex-col gap-1 rounded-lg border border-white/30 bg-black/10 p-3 md:table-row md:border-0 md:bg-transparent md:p-0">
                  <td role="cell" className="break-words text-base font-bold md:table-cell md:font-normal">
                    <span className="sr-only md:hidden">Tenant: </span>
                    {tenant.name}
                  </td>
                  <td role="cell" className="flex justify-between gap-3 md:table-cell">
                    <span className="md:hidden">Due on</span>
                    {getDueDate(tenant.move_in_date)}
                  </td>
                  <td role="cell" className="flex items-center justify-between gap-3 md:table-cell">
                    <span className="md:hidden">Action</span>
                    {tenant.is_invoice_created ? (
                      <span className="text-sm font-medium">Billed</span>
                    ) : (
                      <button
                        type="button"
                        className="min-h-11 cursor-pointer hover:underline md:min-h-0"
                        onClick={() => {
                          navigation(`/tenants/${tenant.id}/invoices/create`);
                        }}
                      >
                        Create Invoice
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className={`text-center ${colors.text}`}>No Tenants</p>
        )}
      </div>
    </>
  );
}
