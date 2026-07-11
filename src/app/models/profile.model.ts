import { User } from './user.model';

export interface Profile {
  userId: number;
  phone: string | null;
  avatar: string | null;
  language: string;
  createdAt: string;
  user?: User;
}

export interface CreateProfileDto {
  userId: number;
  phone?: string;
  avatar?: string;
  language?: string;
}

export type UpdateProfileDto = Partial<CreateProfileDto>;
