import { ParentOrg } from './parent-org.model';

export interface Department {
  id: number;
  parentId: number;
  parent?: ParentOrg;
  parentName?: string;
  departmentName: string;
  manager: string | null;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface CreateDepartmentDto {
  parentId: number;
  departmentName: string;
  manager?: string;
  isActive?: boolean;
}

export type UpdateDepartmentDto = Partial<CreateDepartmentDto>;