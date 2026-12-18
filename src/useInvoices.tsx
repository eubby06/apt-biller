import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import api from "./api";
import type { InvoiceFormData } from "./types";
import type { Invoice } from "./interfaces/invoice";
import { INVOICES_PER_PAGE } from "./invoicePage.ts";
import { mapInvoiceDtoToModel } from "./interfaces/invoice";
import type {
  InvoiceDTO,
  InvoiceFilters,
  PaginatedInvoices,
} from "./interfaces/invoice";

interface LaravelPaginatedResponse {
  data: InvoiceDTO[];
  current_page?: number;
  last_page?: number;
  total?: number;
  meta?: {
    current_page?: number;
    last_page?: number;
    total?: number;
  };
}

export function useAllInvoices(page: number, filters: InvoiceFilters) {
  return useQuery<PaginatedInvoices>({
    queryKey: ["invoices", page, filters],
    queryFn: async () => {
      // Remove null/undefined/empty filter keys before sending query params
      const cleanParams = Object.fromEntries(
        Object.entries({
          page,
          per_page: INVOICES_PER_PAGE,
          ...filters,
        }).filter(
          ([, value]) => value !== null && value !== undefined && value !== "",
        ),
      );

      const { data } = await api.get<LaravelPaginatedResponse>("/invoices", {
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
        throw new Error("Invalid invoice pagination metadata.");
      }

      return {
        data: data.data.map(mapInvoiceDtoToModel),
        currentPage,
        lastPage,
        total,
      };
    },
    placeholderData: keepPreviousData,
  });
}

export function useInvoicesByTenantId(id: number) {
  return useQuery({
    // 1. Add the id to the queryKey array so TanStack tracks it uniquely per user
    queryKey: ["invoicesByTenant", id],

    // 2. Pass the id into your Axios URL
    queryFn: async (): Promise<Invoice[]> => {
      const { data } = await api.get("/invoices", {
        params: { tenant_id: id },
      });

      if (!data || !Array.isArray(data.data)) {
        throw new Error("Invalid invoice response.");
      }

      return data.data.map(mapInvoiceDtoToModel);
    },

    staleTime: 1000 * 60 * 5, // Cache individual profiles for 5 minutes

    // 3. Optional: Prevent the query from running if the id is missing/undefined
    enabled: !!id,
  });
}

export function useInvoicesById(invoiceNumber: string) {
  return useQuery({
    // 1. Add the id to the queryKey array so TanStack tracks it uniquely per user
    queryKey: ["invoicesId", invoiceNumber],

    // 2. Pass the id into your Axios URL
    queryFn: async (): Promise<Invoice> => {
      const { data } = await api.get(`/invoices/${invoiceNumber}`);

      if (!data) {
        throw new Error("Invalid invoice response.");
      }

      return mapInvoiceDtoToModel(data.data);
    },

    staleTime: 1000 * 60 * 5, // Cache individual profiles for 5 minutes

    // 3. Optional: Prevent the query from running if the id is missing/undefined
    enabled: !!invoiceNumber,
  });
}

export function useInvoicesRemove() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (invoiceNumber: string): Promise<void> => {
      await api.delete(`/invoices/${invoiceNumber}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["invoicesByTenant"] });
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
      void queryClient.invalidateQueries({ queryKey: ["allInvoices"] });
    },
  });
}

export function useInvoicesCreate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (invoice: InvoiceFormData): Promise<void> => {
      await api.post("/invoices", invoice);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["invoicesByTenant"] });
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
      void queryClient.invalidateQueries({ queryKey: ["allInvoices"] });
    },
  });
}

export function useInvoicesUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (invoice: InvoiceFormData): Promise<void> => {
      await api.put(`/invoices/${invoice.invoice_number}`, invoice);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["invoicesByTenant"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["invoicesId"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["statusInvoices"],
      });
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
      void queryClient.invalidateQueries({ queryKey: ["allInvoices"] });
    },
  });
}

export function useInvoicesByStatus({
  params,
}: {
  params: { status: string };
}) {
  return useQuery({
    queryKey: ["statusInvoices", params.status],
    queryFn: async (): Promise<InvoiceDTO[]> => {
      const response = await api.get("/invoices", {
        params: params,
      });

      return response.data.data;
    },
    staleTime: 1000 * 60 * 5,
  });
}
