export interface Site {
  id: number;
  siteName: string;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface CreateSiteDto {
  siteName: string;
  isActive?: boolean;
}

export type UpdateSiteDto = Partial<CreateSiteDto>;