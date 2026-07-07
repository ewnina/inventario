export interface User {
  id: number;
  windowsUsername: string;
  displayName: string;
  email: string | null;
  isActive: boolean;
  createdAt: string; // ISO string desde la API
  updatedAt: string;
}

export interface CreateUserDto {
  windowsUsername: string;
  displayName: string;
  email?: string;
  isActive?: boolean;
}

export type UpdateUserDto = Partial<CreateUserDto>;