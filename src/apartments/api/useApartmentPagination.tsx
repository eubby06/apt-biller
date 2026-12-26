import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { parseApartmentPage } from "./ApartmentPage.ts";

export function useApartmentPagination(lastPage?: number) {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseApartmentPage(searchParams);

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
