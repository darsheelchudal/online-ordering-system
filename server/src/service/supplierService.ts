import {
    getAllSupplier,
    getSupplierById,
    createSupplier,
    updateSupplier,
    deleteSupplier,
} from "../repository/supplierRepository.js";
import {
    type Supplier,
    type CreateSupplierDTO,
    type UpdateSupplierDTO,
} from "../types/supplier.types.js";

const getAllSupplierService = async (): Promise<Supplier[]> => {
    const result = await getAllSupplier();
    return result;
};

const getSupplierByIdService = async (id: number): Promise<Supplier | null> => {
    const result = await getSupplierById(id);
    return result;
};

const createSupplierService = async (
    data: CreateSupplierDTO,
): Promise<Supplier> => {
    if (!data.name) {
        throw new Error("Supplier Name is required.");
    }
    if (data.email) {
        const existingSupplier = await getAllSupplier();

        for (const supplier of existingSupplier) {
            if (supplier.email === data.email) {
                throw new Error("Supplier with this email already exists. ");
            }
        }
    }
    const result = await createSupplier(data);
    return result;
};

const updateSupplierService = async (
    id: number,
    data: UpdateSupplierDTO,
): Promise<Supplier | null> => {
    const result = await updateSupplier(id, data);
    return result;
};

const deleteSupplierService = async (id: number): Promise<Supplier | null> => {
    const result = await deleteSupplier(id);
    return result;
};

export {
    getAllSupplierService,
    getSupplierByIdService,
    createSupplierService,
    updateSupplierService,
    deleteSupplierService,
};
