export interface PaginatedResponses<T> {
  data: T[];
  currentPage: number;
  lastPage: number;
  total: number;
}
