import { apiRequest } from "./api";
import type {
  CustomerAuthResponse,
  LoginCustomerPayload,
  RegisterCustomerPayload,
} from "../types/customer";

export const registerCustomer = (payload: RegisterCustomerPayload) =>
  apiRequest<{ message: string }>("/customer/register", {
    method: "POST",
    body: payload,
  });

export const loginCustomer = (payload: LoginCustomerPayload) =>
  apiRequest<CustomerAuthResponse>("/customer/login", {
    method: "POST",
    body: payload,
  });
