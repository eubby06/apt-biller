import React, { useState } from "react";
import type { TenantFormData } from "./types";
import { useNavigate } from "react-router-dom";
import { useTenantsCreate } from "./useTenants";
import TenantForm from "./TenantForm";
import { toast } from "sonner";

const App: React.FC = () => {
  const navigate = useNavigate();
  const createTenant = useTenantsCreate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (payload: TenantFormData) => {
    setIsSubmitting(true);

    createTenant.mutate(payload, {
      onSuccess: () => {
        toast.success("Tenant created successfully.");
        setIsSubmitting(false);
        navigate(`/tenants`);
      },
      onError: (error) => {
        const message =
          error instanceof Error
            ? error.message
            : "Failed to create this tenant.";

        toast.error(message);
      },
    });
  };

  return (
    <>
      <div className="flex items-center justify-between pb-3">
        <h1 className="text-3xl">New Tenant</h1>
      </div>

      <TenantForm
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        submitLabel="Create"
      />
    </>
  );
};

export default App;
