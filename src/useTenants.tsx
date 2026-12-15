import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "./api";
import type { TenantFormData, Tenant } from "./types";

export function useTenants({ params }: { params?: { status?: string } } = {}) {
  return useQuery({
    // 1. The unique cache key for this specific API data
    queryKey: ["tenants", params?.status],

    // 2. The network request function (returns a Promise)
    queryFn: async (): Promise<Tenant[]> => {
      const response = await api.get("/tenants", { params: params });
      return response.data.data;
    },

    // 3. Keep data "fresh" in cache for 5 minutes
    staleTime: 1000 * 60 * 5,
  });
}

export function useTenantsById(id: number) {
  return useQuery({
    // 1. Add the id to the queryKey array so TanStack tracks it uniquely per user
    queryKey: ["tenantId", id],

    // 2. Pass the id into your Axios URL
    queryFn: async (): Promise<Tenant> => {
      const response = await api.get(`/tenants/${id}`);
      return response.data.data;
    },

    staleTime: 1000 * 60 * 5, // Cache individual profiles for 5 minutes

    // 3. Optional: Prevent the query from running if the id is missing/undefined
    enabled: !!id,
  });
}

export function useTenantsCreate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tenant: TenantFormData): Promise<void> => {
      await api.post("/tenants", tenant);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenants"] });
    },
  });
}

export function useTenantsUpdate(id: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tenant: TenantFormData): Promise<void> => {
      await api.put(`/tenants/${id}`, tenant);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenants"] });
      queryClient.invalidateQueries({ queryKey: ["tenantId", id] });
    },
  });
}

export function useTenantsRemove() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number): Promise<void> => {
      await api.delete(`/tenants/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenants"] });
    },
  });
}
