export interface Employee {
  personNumber: number;
  userName: string;
  fullName: string;
  workEmail: string | null;
  jobTitle: string | null;
  departmentId: number;
  departmentName: string;
  userId: number | null;
  siteId: number | null;
  siteName: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
  isActive: boolean;
}

export interface CreateEmployeeDto {
  personNumber: number;
  userName: string;
  fullName: string;
  workEmail?: string;
  jobTitle?: string;
  departmentId: number;
  userId?: number;
  siteId?: number;
  isActive?: boolean;
}

export type UpdateEmployeeDto = Partial<CreateEmployeeDto>;

export interface EmployeeQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  departmentId?: number | null;
  siteId?: number | null;
}
