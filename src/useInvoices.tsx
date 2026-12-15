import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "./api";
import type { InvoiceFormData, Invoice } from "./types";
import { INVOICES_PER_PAGE, mapInvoicePage } from "./invoicePage.ts";

export function useAllInvoices(page: number) {
  return useQuery({
    queryKey: ["allInvoices", page, INVOICES_PER_PAGE],
    queryFn: async () => {
      const response = await api.get<unknown>("/invoices", {
        params: { page, per_page: INVOICES_PER_PAGE },
      });
      return mapInvoicePage(response.data, page);
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useTenantInvoicePage(id: number, page: number) {
  return useQuery({
    queryKey: ["invoicesByTenant", id, page, INVOICES_PER_PAGE],
    queryFn: async () => {
      const response = await api.get<unknown>("/invoices", {
        params: { tenant_id: id, page, per_page: INVOICES_PER_PAGE },
      });
      const result = mapInvoicePage(response.data, page);
      return {
        ...result,
        items: result.items.map((invoice) => ({ ...invoice, tenantId: id })),
      };
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
}

export function useInvoicesByTenantId(id: number) {
  return useQuery({
    // 1. Add the id to the queryKey array so TanStack tracks it uniquely per user
    queryKey: ["invoicesByTenant", id],

    // 2. Pass the id into your Axios URL
    queryFn: async (): Promise<Invoice[]> => {
      const response = await api.get("/invoices", {
        params: { tenant_id: id },
      });
      return response.data.data;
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
      const response = await api.get(`/invoices/${invoiceNumber}`);
      return response.data.data;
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
    queryFn: async (): Promise<Invoice[]> => {
      const response = await api.get("/invoices", {
        params: params,
      });

      return response.data.data;
    },
    staleTime: 1000 * 60 * 5,
  });
}
