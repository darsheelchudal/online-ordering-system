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
  created_at: string;
  items: CustomerOrderItem[];
}
