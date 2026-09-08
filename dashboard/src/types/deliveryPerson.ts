export interface DeliveryPersonType {
    deliveryperson_id: number;
    name: string;
    phone: string;
    email: string;
    vehicle_type?: string;
    status: string;
    current_lat?: number | null;
    current_lon?: number | null;
    created_at: string;
    updated_at: string;
}
