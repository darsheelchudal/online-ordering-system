export interface Product {
  name: string;
  price: number;
  stockQuantity: number;
  description: string;
}

export interface CreateProductDTO {
  name: string;
  price: number;
  stockQuantity: number;
  category_id: number;
  supplier_id: number;
  description?: string;
}

export interface UpdateProductDTO {
  name: string;
  price: string;
  stockQuantity: string;
  description: string;
}
