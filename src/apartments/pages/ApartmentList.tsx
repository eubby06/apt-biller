import { useState } from "react";
import ApartmentTable, {
  ApartmentFilterBox,
} from "../components/ApartmentTable";
import { useAllApartments, parseApartmentPage } from "../api/useApartments";
import { useApartmentPagination } from "../api/useApartmentPagination";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import type { ApartmentFilters } from "../types/apartment.types";
import Button from "../../Button";

export default function Apartments() {
  const navigation = useNavigate();
  const [searchParams] = useSearchParams();
  const { userId } = useParams<{ userId: string }>();
  const page = parseApartmentPage(searchParams);
  const [filters, setFilters] = useState<ApartmentFilters>({
    user_id: Number(userId),
  });
  const { data, isLoading, isError, isPlaceholderData, refetch } =
    useAllApartments(page, filters);
  const { navigate } = useApartmentPagination(data?.lastPage);

  const handleStatusChange = (status: string) => {
    navigate(1); // Always reset to page 1 when filters change
    setFilters((prev) => ({
      ...prev,
      status: (status || null) as ApartmentFilters["status"],
    }));
  };

  if (isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Unable to load apartments.</p>
        <button
          type="button"
          onClick={() => {
            void refetch();
          }}
          className="rounded bg-indigo-600 px-4 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }
  if (
    isLoading ||
    !data ||
    isPlaceholderData ||
    data.currentPage !== page ||
    page > data.lastPage
  ) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading profile...
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3">
        <h1 className="text-3xl">Apartments</h1>
        <Button
          onClick={() => navigation(`/apartments/create`)}
          variant="primary"
        >
          New Apartment
        </Button>
      </div>

      <div className="w-full mx-auto md:p-6 md:bg-white md:border md:border-slate-200 md:rounded-xl md:shadow-sm">
        <div className="md:overflow-x-auto">
          <ApartmentFilterBox
            filters={filters}
            handleStatusChange={handleStatusChange}
          />
          {data.total === 0 ? (
            <p>No apartments found.</p>
          ) : (
            <>
              <ApartmentTable apartments={data} mobileCards />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
