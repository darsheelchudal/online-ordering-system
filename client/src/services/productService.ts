import { apiRequest } from "./api";
import type { Product } from "../types/product";

export const getProducts = () => apiRequest<Product[]>("/product");

export const getRecommendedProducts = (query: string) =>
	apiRequest<Product[]>(`/product/recommendations?query=${encodeURIComponent(query)}`);
