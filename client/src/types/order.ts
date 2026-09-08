export interface OrderItemPayload {
  product_id: number;
  quantity: number;
}

export interface CreateOrderPayload {
  items: OrderItemPayload[];
  payment_type: string;
  payment_status?: string;
  delivery_address: string;
  delivery_lat: number;
  delivery_lon: number;
}

export interface CustomerOrderItem {
  order_item_id: number;
  product_name: string;
  quantity: number;
  price: number;
}

export interface CustomerOrder {
  order_id: number;
  total_amount: number;
  status: string;
  payment_status: string;
  delivery_address: string;
  deliveryperson_id?: number | null;
  delivery_person_name?: string | null;
  delivery_person_phone?: string | null;
  deliveryperson_current_lat?: number | null;
  deliveryperson_current_lon?: number | null;
  deliveryperson_distance_km?: number | null;
  deliveryperson_eta_minutes?: number | null;
  created_at: string;
  items: CustomerOrderItem[];
}
