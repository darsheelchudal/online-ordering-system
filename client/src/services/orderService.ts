import { apiRequest } from "./api";
import type { CreateOrderPayload, CustomerOrder } from "../types/order";

interface CreateOrderResponse {
  message: string;
  data: {
    order_id: number;
  };
}

export const createOrder = (payload: CreateOrderPayload, token: string) =>
  apiRequest<CreateOrderResponse>("/orders", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: payload,
  });

export const getCustomerOrders = (token: string) =>
  apiRequest<CustomerOrder[]>("/orders/mine", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const cancelCustomerOrder = (orderId: number, token: string) =>
  apiRequest<{ message: string; data: CustomerOrder }>(`/orders/${orderId}/cancel`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
