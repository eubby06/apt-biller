export interface InvoiceRow {
  id: number | string;
  invoiceNumber: string | null;
  tenantId: number | null;
  tenantName: string | null;
  billingPeriod: string | null;
  totalAmount: number | null;
  previousDate: string | null;
  previousReading: number | null;
  currentDate: string | null;
  currentReading: number | null;
  paymentStatus: string | null;
}

export interface InvoicePage {
  items: InvoiceRow[];
  currentPage: number;
  lastPage: number;
  total: number;
}

export const INVOICES_PER_PAGE = 10;

export function parseInvoicePage(params: URLSearchParams): number {
  const values = params.getAll("page");
  if (values.length !== 1 || !/^[1-9]\d*$/.test(values[0])) return 1;
  const page = Number(values[0]);
  return Number.isSafeInteger(page) ? page : 1;
}

export function invoicePageNumbers(currentPage: number, lastPage: number): number[] {
  const pages = new Set([1, lastPage]);
  for (let page = Math.max(1, currentPage - 2); page <= Math.min(lastPage, currentPage + 2); page++) {
    pages.add(page);
  }
  return [...pages].sort((a, b) => a - b);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function amount(value: unknown): number | null {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function positiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function tenantId(value: unknown): number | null {
  const parsed = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  return positiveInteger(parsed) ? parsed : null;
}

function date(value: unknown): string | null {
  const parsed = text(value);
  return parsed && Number.isFinite(Date.parse(parsed)) ? parsed : null;
}

export function mapInvoiceRow(item: unknown): InvoiceRow {
  if (!isRecord(item) || !(
    (typeof item.id === "number" && Number.isSafeInteger(item.id)) ||
    (typeof item.id === "string" && item.id.trim())
  )) {
    throw new Error("Invalid invoice identifier.");
  }
  const tenant = isRecord(item.tenant) ? item.tenant : null;
  return {
    id: item.id,
    invoiceNumber: text(item.invoice_number),
    tenantId: tenantId(item.tenant_id) ?? tenantId(tenant?.id),
    tenantName: text(tenant?.name),
    billingPeriod: text(item.billing_month),
    totalAmount: amount(item.total),
    previousDate: date(item.prev_date),
    previousReading: amount(item.prev_reading),
    currentDate: date(item.curr_date),
    currentReading: amount(item.curr_reading),
    paymentStatus: text(item.status),
  };
}

export function mapInvoicePage(value: unknown, requestedPage: number): InvoicePage {
  if (!isRecord(value) || value.success === false || !Array.isArray(value.data) || !isRecord(value.meta)) {
    throw new Error("Invalid invoice response.");
  }
  const { current_page: currentPage, last_page: lastPage, per_page: perPage, total } = value.meta;
  if (
    !positiveInteger(currentPage) || currentPage !== requestedPage ||
    !positiveInteger(lastPage) || perPage !== INVOICES_PER_PAGE ||
    typeof total !== "number" || !Number.isSafeInteger(total) || total < 0 ||
    lastPage !== Math.max(1, Math.ceil(total / INVOICES_PER_PAGE)) ||
    value.data.length !== Math.min(INVOICES_PER_PAGE, Math.max(0, total - (currentPage - 1) * INVOICES_PER_PAGE))
  ) {
    throw new Error("Invalid invoice pagination metadata.");
  }

  const ids = new Set<number | string>();
  const items = value.data.map((item: unknown): InvoiceRow => {
    const row = mapInvoiceRow(item);
    if (ids.has(row.id)) throw new Error("Duplicate invoice identifier.");
    ids.add(row.id);
    return row;
  });
  return { items, currentPage, lastPage, total };
}
