// 1. Raw DTO matching Laravel's JSON response
export interface InvoiceDTO {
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
  status: "paid" | "unpaid" | "overdue";
  tenant?: {
    id?: number;
    name: string;
    unit: number;
    total_heads: number;
    rent_amount: number;
    internet_plan: string;
    has_car: boolean;
    move_in_date: string;
    avatar_url: string;
  };
}

// 2. Clean UI Model
export interface Invoice {
  id: number;
  billingMonth: string;
  invoiceNumber: string;
  tenantId: number;
  prevDate: string;
  prevReading: number;
  currDate: string;
  currReading: number;
  electricityRate: number;
  electricityAmount: number;
  totalHeads: number;
  waterRate: number;
  waterAmount: number;
  rentAmount: number;
  internetAmount: number;
  parkingAmount: number;
  total: number;
  formattedAmount: string;
  dueDate: string;
  status: "paid" | "unpaid" | "overdue";
  tenant?: {
    id?: number;
    name: string;
    unit: number;
    totalHeads: number;
    rentAmount: number;
    internetPlan: string;
    hasCar: boolean;
    moveInDate: string;
    avatarUrl: string;
  };
}

// 3. Filter state (will be populated manually or by AI later)
export interface InvoiceFilters {
  status?: "paid" | "unpaid" | "overdue" | null;
  billing_month?: string | null;
  tenant_id?: number | null;
  tenant_name?: string | null;
  min_amount?: number | null;
  due_before?: string | null;
  due_after?: string | null;
}

// 4. Paginated response wrapper
export interface PaginatedInvoices<T = Invoice> {
  data: T[];
  currentPage: number;
  lastPage: number;
  total: number;
}

// 5. Mapper function
export function mapInvoiceDtoToModel(dto: InvoiceDTO): Invoice {
  return {
    id: dto.id,
    billingMonth: dto.billing_month,
    invoiceNumber: dto.invoice_number,
    tenantId: dto.tenant_id,
    prevDate: dto.prev_date,
    prevReading: dto.prev_reading,
    currDate: dto.curr_date,
    currReading: dto.curr_reading,
    electricityRate: dto.electricity_rate,
    electricityAmount: dto.electricity_amount,
    totalHeads: dto.total_heads,
    waterRate: dto.water_rate,
    waterAmount: dto.water_amount,
    rentAmount: dto.rent_amount,
    internetAmount: dto.internet_amount,
    parkingAmount: dto.parking_amount,
    total: dto.total,
    status: dto.status,
    tenant: dto.tenant
      ? {
          id: dto.tenant.id,
          name: dto.tenant.name,
          unit: dto.tenant.unit,
          totalHeads: dto.tenant.total_heads,
          rentAmount: dto.tenant.rent_amount,
          internetPlan: dto.tenant.internet_plan,
          hasCar: dto.tenant.has_car,
          moveInDate: dto.tenant.move_in_date,
          avatarUrl: dto.tenant.avatar_url,
        }
      : undefined,
    formattedAmount: new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(Number(dto.total)),
    dueDate: new Date(dto.billing_month).toLocaleDateString("en-PH", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  };
}
