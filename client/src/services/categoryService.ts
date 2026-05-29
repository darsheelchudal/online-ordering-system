import { apiRequest } from "./api";
import type { Category } from "../types/category";

export const getCategories = () => apiRequest<Category[]>("/category");
