import {User} from "./User";

export interface Plant {
  id: number;
  name: string;
  description: string;
  wateringInterval: number;
  isRare: boolean;
  lastWatered: string;
  photoUrl?: string | null;
  localPhotoPath?: string;
  latitude?: number | null;
  longitude?: number | null;
  ownerId?: number;
  createdAt?: string;
  nextWatering?: string;
  owner: User
}

export interface UpdatePlantDto {
  name?: string;
  description?: string;
  wateringInterval?: number;
  isRare?: boolean;
  lastWatered?: string;
  photoUrl?: string | null;
  localPhotoPath?: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface CreatePlantDto {
  name: string;
  description: string;
  wateringInterval: number;
  isRare: boolean;
  lastWatered: string;
  photoUrl?: string | null;
  localPhotoPath?: string;
  latitude?: number | null;
  longitude?: number | null;
  ownerId: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}