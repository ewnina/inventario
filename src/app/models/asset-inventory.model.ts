export interface AssetInventory {
  id: number;
  modelId: number;
  modelName?: string;
  brandName?: string;
  locationId: number;
  locationName?: string;
  siteName?: string;
  quantity: number;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface CreateAssetInventoryDto {
  modelId: number;
  locationId: number;
  quantity: number;
}

export type UpdateAssetInventoryDto = Partial<CreateAssetInventoryDto>;

export interface AdjustQuantityDto {
  delta: number;
}