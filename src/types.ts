export interface Tenant {
  id?: number | undefined;
  name: string;
  unit: number;
  move_in_date: string;
  total_heads: number;
  rent_amount: number;
  internet_plan: string;
  has_car: boolean;
  is_invoice_created: boolean;
}

export type InvoiceStatus = "pending" | "paid";

export interface Invoice {
  id: number;
  billing_month: string;
  invoice_number: string;
  tenant_id: number;
  prev_date: string;
  prev_reading: number;
  curr_date: string;
  curr_reading: number;
  electricity_rate: number;
  electricity_amount: number;
  total_heads: number;
  water_rate: number;
  water_amount: number;
  rent_amount: number;
  internet_amount: number;
  parking_amount: number;
  total: number;
  status: InvoiceStatus;
  tenant: Tenant | null;
}

export interface InvoiceFormData {
  id?: number;
  billing_month: string;
  invoice_number?: string;
  tenant_id: number;
  prev_date: string | null;
  prev_reading: number;
  curr_date: string | null;
  curr_reading: number;
  status: string;
}

export interface TenantFormData {
  id?: number;
  name: string;
  unit: number;
  move_in_date: string | null;
  total_heads: number;
  rent_amount: number;
  internet_plan: string;
  has_car: boolean;
}

export interface Settings {
  tenant_id: number;
  water_rate: number;
  electricity_rate: number;
  internet_lowspeed_rate: number;
  internet_highspeed_rate: number;
  parking_rate: number;
}
