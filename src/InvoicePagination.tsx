import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { invoicePageNumbers, parseInvoicePage } from "./invoicePage.ts";
import type { PaginatedInvoices } from "./interfaces/invoice";

export function useInvoicePagination(lastPage?: number) {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInvoicePage(searchParams);

  useEffect(() => {
    const target = lastPage !== undefined && page > lastPage ? lastPage : page;
    const values = searchParams.getAll("page");
    if (values.length !== 1 || values[0] !== String(target)) {
      const next = new URLSearchParams(searchParams);
      next.set("page", String(target));
      setSearchParams(next, { replace: true });
    }
  }, [lastPage, page, searchParams, setSearchParams]);

  const navigate = (target: number) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(target));
    setSearchParams(next);
  };
  return { page, navigate };
}

export default function InvoicePagination({ invoices, navigate }: {
  invoices: PaginatedInvoices<unknown>;
  navigate: (page: number) => void;
}) {
  const { currentPage: page, lastPage } = invoices;
  const numbers = invoicePageNumbers(page, lastPage);
  return (
    <nav aria-label="Invoice pages" className="flex flex-wrap items-center gap-2">
      <button type="button" disabled={page === 1} onClick={() => navigate(page - 1)} className="rounded border px-3 py-2 disabled:opacity-50">Previous</button>
      {numbers.map((number, index) => (
        <span key={number} className="flex items-center gap-2">
          {index > 0 && number - numbers[index - 1] > 1 && <span aria-hidden="true">...</span>}
          <button type="button" aria-label={`Page ${number}`} aria-current={page === number ? "page" : undefined} onClick={() => navigate(number)} className={`rounded border px-3 py-2 ${page === number ? "bg-indigo-600 text-white" : ""}`}>{number}</button>
        </span>
      ))}
      <button type="button" disabled={page === lastPage} onClick={() => navigate(page + 1)} className="rounded border px-3 py-2 disabled:opacity-50">Next</button>
    </nav>
  );
}
