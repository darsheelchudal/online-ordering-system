import { toServerAssetUrl } from "../services/api";
import type { Product } from "../types/product";

export const getProductStock = (product: Product): number => {
  if (typeof product.stockquantity === "number") {
    return product.stockquantity;
  }

  if (typeof product.stockQuantity === "number") {
    return product.stockQuantity;
  }

  return 0;
};

export const getProductImage = (product: Product): string => toServerAssetUrl(product.image_url);
