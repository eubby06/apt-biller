import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useInvoicesById } from "./useInvoices";
import { useTenantsById } from "./useTenants";
import { useSettings } from "./useSettings";
import Button from "./Button";
import { formatCurrency } from "./FormatCurrency";
import type { Settings } from "./types";

type InternetPlan = "low_speed" | "high_speed";

const PLAN_RATE_KEYS: Record<InternetPlan, keyof Settings> = {
  low_speed: "internet_lowspeed_rate",
  high_speed: "internet_highspeed_rate",
};

function getTenantInternetRate(
  settings: Settings,
  plan?: string | null,
): number {
  if (!plan || !(plan in PLAN_RATE_KEYS)) return 0;
  const key = PLAN_RATE_KEYS[plan as InternetPlan];
  return settings[key] ?? 0;
}

const App: React.FC = () => {
  const { tenantId, invoiceNumber = "" } = useParams<{
    tenantId: string;
    invoiceNumber: string;
  }>();

  const {
    data: tenant,
    isLoading: isTenantLoading,
    isError: isTenantError,
    error: tenantError,
  } = useTenantsById(Number(tenantId));

  const {
    data: invoice,
    isLoading: isInvoiceLoading,
    isError: isInvoiceError,
    error: invoiceError,
  } = useInvoicesById(invoiceNumber);

  const {
    data: settings,
    isLoading: isSettingsLoading,
    isError: isSettingsError,
    error: settingsError,
  } = useSettings();

  const navigate = useNavigate();

  if (isInvoiceLoading) return <div>Loading...</div>;
  if (isInvoiceError) return <div>Error: {invoiceError.message}</div>;
  if (!invoice) return <div>Invoice not found.</div>;

  if (isTenantLoading) return <div>Loading...</div>;
  if (isTenantError) return <div>Error: {tenantError.message}</div>;
  if (!tenant) return <div>Tenant not found.</div>;

  if (isSettingsLoading) return <div>Loading...</div>;
  if (isSettingsError) return <div>Error: {settingsError.message}</div>;
  if (!settings) return <div>Settings not found.</div>;

  return (
    <>
      <div className="flex items-center justify-between pb-3">
        <div>
          <h1 className="text-3xl">Edit</h1>
        </div>

        <Button
          onClick={() => {
            navigate(`/tenants/${tenant.id}/invoices`);
          }}
          variant="primary"
        >
          Back
        </Button>
      </div>

      <div className="w-full mx-auto p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
        Hi {tenant.name}, mao ni ang bills for this month:{" "}
        {formatCurrency(invoice.electricityAmount)}(
        {invoice.currReading - invoice.prevReading}kwh),{" "}
        {formatCurrency(invoice.waterAmount)}(water),{" "}
        {formatCurrency(tenant.rent_amount)}(rent),{" "}
        {invoice.parkingAmount
          ? formatCurrency(invoice.parkingAmount) + "(parking), "
          : ""}
        {tenant.internet_plan === "no_plan"
          ? ""
          : formatCurrency(
              getTenantInternetRate(settings, tenant.internet_plan),
            ) + "(net), "}
        and total is {formatCurrency(invoice.total)}. Thanks.
      </div>
    </>
  );
};

export default App;
