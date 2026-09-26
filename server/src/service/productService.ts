import {
    createProduct,
    deleteProduct,
    getAllProduct,
    getProductById,
    updateProduct,
} from "../repository/productRepository.js";

import {getCategoryById} from "../repository/categoryRepository.js";
import {getSupplierById} from "../repository/supplierRepository.js";

import type {CreateProductDTO, Product, UpdateProductDTO} from "../types/product.types.js";
import {deleteFile} from "../utils/file.js";
import {getSimilarProducts} from "../utils/recommendation.js";


const getAllProductService = async (): Promise<Product[]> => {
    const result = await getAllProduct();
    return result;
};

const getProductByIdService = async (id: number): Promise<Product | null> => {
    const result = await getProductById(id);
    return result;
};

const getRecommendedProductsService = async (query: string): Promise<Product[]> => {
    const products = await getAllProduct();
    return getSimilarProducts(query, products);
};

const createProductService = async (data: CreateProductDTO): Promise<Product> => {
    if (!data.name || !data.price) {
        throw new Error("Name and Price are required.");
    }

    const category = await getCategoryById(data.category_id);
    if (!category) {
        throw new Error("Invalid Category ID. ");
    }

    const supplier = await getSupplierById(data.supplier_id);
    if (!supplier) {
        throw new Error("Invalid Supplier ID.");
    }

    const result = await createProduct(data);
    return result;

};

const updateProductService = async (id: number, data: UpdateProductDTO): Promise<Product | null> => {
    const result = await updateProduct(id, data);
    return result;
}

const deleteProductService = async (id: number): Promise<Product | null> => {
    const validProduct = await getProductById(id);
    if (!validProduct) {
        throw new Error("The product with this ID is not valid. ");
    }
    const result = await deleteProduct(id);
    if (result && result.image_url) {
        deleteFile(result.image_url);
    }
    return result;
}

export {
    getAllProductService,
    getProductByIdService,
    getRecommendedProductsService,
    createProductService,
    updateProductService,
    deleteProductService,
}