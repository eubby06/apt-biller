import { useQuery } from "@tanstack/react-query";
import api from "./api";

export function useUser() {
  const token = localStorage.getItem("token");

  return useQuery({
    queryKey: ["user", token],
    queryFn: async () => {
      const res = await api.get("/user");
      return res.data;
    },
    enabled: !!token,
    retry: false, // Don't retry if it fails (401)
    staleTime: 1000 * 60 * 10, // Cache for 10 mins
  });
}
