export type AttributeDataType = 'text' | 'number' | 'date' | 'boolean';

export interface AssetTypeAttribute {
  id: number;
  assetTypeId: number;
  assetTypeName?: string;
  attributeName: string;
  dataType: AttributeDataType;
  isRequired: boolean;
  isUnique: boolean;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface CreateAssetTypeAttributeDto {
  assetTypeId: number;
  attributeName: string;
  dataType: AttributeDataType;
  isRequired?: boolean;
  isUnique?: boolean;
  displayOrder?: number;
  isActive?: boolean;
}

export type UpdateAssetTypeAttributeDto = Partial<CreateAssetTypeAttributeDto>;