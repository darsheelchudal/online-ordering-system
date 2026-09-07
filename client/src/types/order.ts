export interface OrderItemPayload {
  product_id: number;
  quantity: number;
}

export interface CreateOrderPayload {
  items: OrderItemPayload[];
  payment_type: string;
  payment_status: string;
  delivery_address: string;
  delivery_lat: number;
  delivery_lon: number;
}
