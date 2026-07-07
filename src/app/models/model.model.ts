

export interface Model {
  id: number;
  brandId: number;
  brandName: string;
  modelName: string;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface CreateModelDto {
  brandId: number;
  modelName: string;
  isActive?: boolean;
}

export type UpdateModelDto = Partial<CreateModelDto>;