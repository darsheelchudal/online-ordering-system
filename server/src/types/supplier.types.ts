export interface Supplier {
  supplier_id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  status: string;
  created_at: Date;
  updated_at: Date;
}

// DTO - Data Transfer Object
export interface CreateSupplierDTO {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  status: string;
}

export interface UpdateSupplierDTO {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  status?: string;
}
