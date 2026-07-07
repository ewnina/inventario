import { Site } from './site.model';

export interface Location {
  id: number;
  siteId: number;
  site?: Site;
  siteName?: string; // aplanado desde el backend
  locationName: string;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface CreateLocationDto {
  siteId: number;
  locationName: string;
  isActive?: boolean;
}

export type UpdateLocationDto = Partial<CreateLocationDto>;