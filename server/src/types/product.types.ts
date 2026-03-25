export interface Product {
  product_id: number;
  name: string;
  price: number;
  stockQuantity: number;
  category_id: number | null;
  supplier_id: number | null;
  description?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateProductDTO {
  name: string;
  price: number;
  stockQuantity?: number;
  category_id: number;
  supplier_id: number;
  description?: string;
}

export interface UpdateProductDTO {
  name?: string;
  price?: number;
  stockQuantity?: number;
  description?: string;
  category_id?: number;
  supplier_id?: number;
  is_active?: number;
}
