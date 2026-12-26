export const APARTMENTS_PER_PAGE = 10;

export function parseApartmentPage(params: URLSearchParams): number {
  const values = params.getAll("page");
  if (values.length !== 1 || !/^[1-9]\d*$/.test(values[0])) return 1;
  const page = Number(values[0]);
  return Number.isSafeInteger(page) ? page : 1;
}

export function apartmentPageNumbers(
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
