export interface Apartment {
  id?: number;
  userId: number;
  location: string;
  status: "opened" | "closed";
}

export interface PaginatedApartments<T = Apartment> {
  data: T[];
  currentPage: number;
  lastPage: number;
  total: number;
}

export interface ApartmentFilters {
  status?: "opened" | "closed" | null;
  user_id?: number | null;
  location?: number | null;
}

export interface ApartmentDTO {
  id: number;
  location: string;
  user_id: number;
  status: "opened" | "closed";
}

export function mapApartmentDtoToModel(dto: ApartmentDTO): Apartment {
  return {
    id: dto.id,
    location: dto.location,
    userId: dto.user_id,
    status: dto.status,
  };
}
