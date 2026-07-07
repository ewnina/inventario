export interface AssetType {
  id: number;
  typeName: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface CreateAssetTypeDto {
  typeName: string;
  description?: string;
  isActive?: boolean;
}

export type UpdateAssetTypeDto = Partial<CreateAssetTypeDto>;