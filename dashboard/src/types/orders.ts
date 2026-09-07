export interface OrderItemType {
    order_id: number;
    product_id: number;
    quantity: number;
    price: number;
    product_name?: string;
    image_url?: string;
}

export interface OrderType {
    order_id: number;
    customer_id: number;
    admin_id?: number | null;
    deliveryPerson_id?: number | null;
    order_date?: string;
    total_amount: number;
    status: string;
    payment_type: string;
    payment_status: string;
    delivery_address: string;
    delivery_lat?: number | null;
    delivery_lon?: number | null;
    created_at: string;
    updated_at: string;
    customer_name?: string;
    customer_email?: string;
    customer_phone?: string;
    delivery_person_name?: string;
    delivery_person_phone?: string;
    items: OrderItemType[];
}

export interface DeliveryPersonType {
    deliveryperson_id: number;
    name: string;
    phone: string;
    status: string;
    current_lat?: number;
    current_lon?: number;
}
