export interface Product {
  product_id: number;
  name: string;
  price: number;
  stockquantity?: number;
  stockQuantity?: number;
  category_id: number | null;
  category_name?: string;
  description?: string;
  image_url?: string | null;
}
