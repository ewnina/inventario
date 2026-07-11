export interface User {
  id: number;
  userName: string;
  displayName: string;
  email: string | null;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface CreateUserDto {
  userName: string;
  displayName: string;
  email?: string;
  isActive?: boolean;
}

export type UpdateUserDto = Partial<CreateUserDto>;