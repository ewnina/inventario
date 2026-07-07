export interface ParentOrg {
  id: number;
  parentName: string;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface CreateParentOrgDto {
  parentName: string;
  isActive?: boolean;
}

export type UpdateParentOrgDto = Partial<CreateParentOrgDto>;