import type { Customer } from "./customer";

export interface CustomerAuthFormValues {
  name: string;
  email: string;
  password: string;
  address: string;
  phone: string;
}

export interface StoredCustomerSession {
  token: string;
  customer: Customer;
}