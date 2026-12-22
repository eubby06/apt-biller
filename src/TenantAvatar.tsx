import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Tenant } from "./types";
import api from "./api";

export function TenantAvatar(tenant: Tenant) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const queryClient = useQueryClient();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("avatar", file);

    setIsUploading(true);
    try {
      await api.post(`/tenants/${tenant.id}/avatar`, formData);

      // Refresh tenant queries so the new avatar_url appears everywhere
      queryClient.invalidateQueries({ queryKey: ["tenantId", tenant.id] });
      queryClient.invalidateQueries({ queryKey: ["tenants"] });
    } catch (error) {
      console.error("Avatar upload failed:", error);
    } finally {
      setIsUploading(false);
      // Reset input so selecting the same file again still triggers onChange
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const initials = tenant.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative inline-block shrink-0">
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        title="Click to upload avatar"
        className="group relative h-9 w-9 overflow-hidden rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
      >
        {tenant.avatar_url ? (
          <img
            src={tenant.avatar_url}
            alt={tenant.name}
            className="h-9 w-9 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
            {initials}
          </span>
        )}

        {/* Hover / Loading Overlay */}
        <span
          className={`absolute inset-0 flex items-center justify-center rounded-full bg-black/50 text-[10px] font-medium text-white transition-opacity ${
            isUploading ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          {isUploading ? "..." : "Edit"}
        </span>
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
