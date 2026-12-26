import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import api from "../../api";
import type {
  ApartmentDTO,
  PaginatedApartments,
  ApartmentFilters,
} from "../types/apartment.types";
import { mapApartmentDtoToModel } from "../types/apartment.types";

export const APARTMENTS_PER_PAGE = 10;

interface LaravelPaginatedResponse {
  data: ApartmentDTO[];
  current_page?: number;
  last_page?: number;
  total?: number;
  meta?: {
    current_page?: number;
    last_page?: number;
    total?: number;
  };
}

export function useApartmentsRemove() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (apartmentId: number): Promise<void> => {
      await api.delete(`/invoices/${apartmentId}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["invoicesByTenant"] });
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
      void queryClient.invalidateQueries({ queryKey: ["allInvoices"] });
    },
  });
}

export function useAllApartments(page: number, filters: ApartmentFilters) {
  return useQuery<PaginatedApartments>({
    queryKey: ["apartments", page, filters],
    queryFn: async () => {
      // Remove null/undefined/empty filter keys before sending query params
      const cleanParams = Object.fromEntries(
        Object.entries({
          page,
          per_page: APARTMENTS_PER_PAGE,
          ...filters,
        }).filter(
          ([, value]) => value !== null && value !== undefined && value !== "",
        ),
      );

      const { data } = await api.get<LaravelPaginatedResponse>("/apartments", {
        params: cleanParams,
      });

      if (!data || !Array.isArray(data.data)) {
        throw new Error("Invalid invoice response.");
      }
      const metadata = data.meta ?? data;
      const {
        current_page: currentPage,
        last_page: lastPage,
        total,
      } = metadata;
      if (
        typeof currentPage !== "number" ||
        !Number.isSafeInteger(currentPage) ||
        currentPage < 1 ||
        typeof lastPage !== "number" ||
        !Number.isSafeInteger(lastPage) ||
        lastPage < 1 ||
        typeof total !== "number" ||
        !Number.isSafeInteger(total) ||
        total < 0
      ) {
        throw new Error("Invalid apartment pagination metadata.");
      }

      return {
        data: data.data.map(mapApartmentDtoToModel),
        currentPage,
        lastPage,
        total,
      };
    },
    placeholderData: keepPreviousData,
  });
}

export function parseApartmentPage(params: URLSearchParams): number {
  const values = params.getAll("page");
  if (values.length !== 1 || !/^[1-9]\d*$/.test(values[0])) return 1;
  const page = Number(values[0]);
  return Number.isSafeInteger(page) ? page : 1;
}

export function ApartmentPageNumbers(
  currentPage: number,
  lastPage: number,
): number[] {
  const pages = new Set([1, lastPage]);
  for (
    let page = Math.max(1, currentPage - 2);
    page <= Math.min(lastPage, currentPage + 2);
    page++
  ) {
    pages.add(page);
  }
  return [...pages].sort((a, b) => a - b);
}

export function ApartmentFilterBox({
  filters,
  handleStatusChange,
  handleBillingMonthChange,
}: {
  filters: ApartmentFilters;
  handleStatusChange: (value: string) => void;
  handleBillingMonthChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col items-end sm:flex-row sm:justify-end gap-4 mb-6">
      <select
        aria-label="Apartment status"
        value={filters.status ?? ""}
        onChange={(e) => handleStatusChange(e.target.value)}
        className="rounded-md border pl-3 pr-8 py-2 text-sm"
      >
        <option value="">All</option>
        <option value="unpaid">Opened</option>
        <option value="overdue">Closed</option>
      </select>
    </div>
  );
}
