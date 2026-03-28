export interface Orders {
    order_id: number;
    customer_id: number;
    deliveryPerson_id: number;
    total_amount: number;
    status: string;
    created_at: Date;
}

export interface OrderItem {
    order_id: number;
    product_id: number;
    quantity: number;
    price: number;
}

export interface CreateOrdersDTO {
    items: {
        product_id: number;
        quantity: number;
    }[];
}