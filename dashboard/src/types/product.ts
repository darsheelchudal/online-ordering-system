export interface ProductType {
    image_url: string | undefined;
    product_id: number;
    name: string;
    price: number;
    stockquantity: number;
    category_id: number;
    supplier_id: number;
    category_name: string;
    supplier_name: string;
    description: string;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}