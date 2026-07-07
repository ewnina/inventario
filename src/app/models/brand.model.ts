export interface Brand {
  id: number;
  brandName: string;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface CreateBrandDto {
  brandName: string;
  isActive?: boolean;
}

export type UpdateBrandDto = Partial<CreateBrandDto>;