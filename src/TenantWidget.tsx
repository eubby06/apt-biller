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
  const tableStyle = `w-full text-left border-collapse ${colors.text}`;
  const wrapperStyle = `${colors.background} flex-1 rounded-md p-6`;

  const navigation = useNavigate();

  return (
    <>
      <div className={wrapperStyle}>
        <h1 className={headingStyle}>{title}</h1>
        {tenants.length > 0 ? (
          <table className={tableStyle}>
            <thead>
              <tr>
                <th>Tenant</th>
                <th>Due on</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((tenant: Tenant) => (
                <tr key={tenant.id}>
                  <td>
                    <a
                      className="cursor-pointer"
                      onClick={() => {
                        navigation(`/tenants/${tenant.id}/invoices`);
                      }}
                    ></a>
                    {tenant.name}
                  </td>
                  <td>{getDueDate(tenant.move_in_date)}</td>
                  <td>
                    {tenant.is_invoice_created ? (
                      <span className="text-sm font-medium">Billed</span>
                    ) : (
                      <a
                        className="cursor-pointer hover:underline"
                        onClick={() => {
                          navigation(`/tenants/${tenant.id}/invoices/create`);
                        }}
                      >
                        Create Invoice
                      </a>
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
