import { apiRequest } from "./api";
import type { Product } from "../types/product";

export const getProducts = () => apiRequest<Product[]>("/product");
