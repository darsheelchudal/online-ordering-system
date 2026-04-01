import bcrypt from "bcryptjs";

import {createAdmin, getAdminByEmail} from "../repository/adminRepository.js";
import type {Admin, CreateAdminDTO} from "../types/admin.types.js";

const SALT_ROUNDS = 10;
const createAdminService = async (data: CreateAdminDTO): Promise<Admin> => {
    if (!data.name) {
        throw new Error("Name is required. ");
    }
    if (!data.email) {
        throw new Error("Email is required. ");
    }
    if (!data.password) {
        throw new Error("Password is required. ");
    }

    const existingEmail = await getAdminByEmail(data.email);
    if (existingEmail) {
        throw new Error("Admin with this email already exists. ");
    }

    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

    const admin = await createAdmin({...data, password: hashedPassword});

    return admin;
}