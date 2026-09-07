import { apiRequest } from "./api";
import type { CreateOrderPayload } from "../types/order";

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
