export interface Customer {
    customer_id: number;
    name: string;
    email: string;
    password: string;
    address: string;
    phone: string,
    is_active: boolean;
    wallet_balance: number;
    created_at: Date;
    updated_at: Date;
}

export interface CreateCustomerDTO {
    name: string;
    email: string;
    password: string;
    address: string;
    phone: string;
}

export interface LoginCustomerDTO {
    email: string;
    password: string;
}

export interface JWTPayload {
    customer_id: number;
    email: string;
    name?: string;
}