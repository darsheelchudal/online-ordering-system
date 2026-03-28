export interface Orders {
    order_id: number;
    customer_id: number;
    admin_id: number;
    deliveryPerson_id: number;
    order_date: Date;
    total_amount: number;
    status: string;
    payment_type: string;
    payment_status: string;
    delivery_address: string;
    delivery_lat: number;
    delivery_lon: number;
    created_at: Date;
    updated_at: Date;
}

export interface OrderItem {
    order_id: number;
    product_id: number;
    orderItemNo: number;
    quantity: number;
    price: number;
    total_price: number;
}

export interface CreateOrderDTO {
    items: {
        product_id: number;
        quantity: number;
    }[];
}