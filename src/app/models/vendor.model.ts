export interface Vendor {
  id: number;
  vendorName: string;
  email: string | null;
  phoneNumber: string | null;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface CreateVendorDto {
  vendorName: string;
  email?: string;
  phoneNumber?: string;
  isActive?: boolean;
}

export type UpdateVendorDto = Partial<CreateVendorDto>;