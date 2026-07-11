export interface Role {
  id: number;
  roleName: string;
  description: string | null;
  createdBy: string;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string | null;
  isActive: boolean;
}

export interface CreateRoleDto {
  roleName: string;
  description?: string;
  isActive?: boolean;
}

export type UpdateRoleDto = Partial<CreateRoleDto>;
