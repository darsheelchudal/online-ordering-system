export type PaymentStatus = "PENDING" | "PAID" | "FAILED";

export type PaymentMethod = "COD | ONLINE"

export interface Payment {
    payment_id: number;
    customer_id: number;
    order_id: number;
    deliveryPerson_id: number;
    payment_date: Date;
    amount: number;
    status: PaymentStatus;
    payment_method: PaymentMethod;
    deliveryPerson_share: number;
    business_share: number;
    refund_status: string;
    created_at: Date;
    updated_at: Date;
    transaction_id: string;
}


export interface CreatePaymentDTO {
    order_id: number;
    payment_method: PaymentMethod;
}