export type DeliveryStatus = "AVAILABLE | BUSY"

export interface DeliveryPerson {
    name: string;
    phone: string;
    current_lat?: number;
    current_lon?: number;
    status: string;
    payment_due: number;
    total_earned: number;
    created_at: number;
    updated_at: number;
}

export interface CreateDeliveryPersonDTO {
    name: string;
    phone: string;
}

export interface UpdateDeliveryPersonDTO {
    name?: string,
    phone?: string;
    status?: string;
}