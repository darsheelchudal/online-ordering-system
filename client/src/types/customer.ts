export interface Customer {
  customer_id: number;
  name: string;
  email: string;
}

export interface RegisterCustomerPayload {
  name: string;
  email: string;
  password: string;
  address: string;
  phone: string;
}

export interface LoginCustomerPayload {
  email: string;
  password: string;
}

export interface CustomerAuthResponse {
  token: string;
  customer: Customer;
}
