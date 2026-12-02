import type { Tenant } from "./types";
import { useNavigate } from "react-router-dom";
import { formatMonthDay } from "./dueDate";

interface TenantWidgetProps {
  tenants: Tenant[];
  title: string;
  color: string;
}

export default function TenantWidget({
  tenants,
  title,
  color,
}: TenantWidgetProps) {
  const headingStyle = `text-2xl sm:text-3xl font-bold tracking-tight text-red-50 mb-2 border-b-1 border-${color}-200 pb-2`;
  const tableStyle = `w-full text-left border-collapse text-${color}-200`;
  const wrapperStyle = `bg-${color}-500 flex-1 rounded-md p-6`;

  const navigation = useNavigate();

  return (
    <>
      <div className={wrapperStyle}>
        <h1 className={headingStyle}>{title}</h1>
        <table className={tableStyle}>
          <thead>
            <tr>
              <th>Tenant</th>
              <th>Due Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {tenants.map((tenant: Tenant) => (
              <tr key={tenant.id}>
                <td>{tenant.name}</td>
                <td>{formatMonthDay(tenant.move_in_date)}</td>
                <td>
                  <button
                    onClick={() => {
                      navigation(`/tenants/${tenant.id}/invoices`);
                    }}
                  >
                    view
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
