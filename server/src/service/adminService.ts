import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

import {createAdmin, getAdminByEmail} from "../repository/adminRepository.js";
import type {Admin, CreateAdminDTO, LoginAdminDTO} from "../types/admin.types.js";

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


const loginAdminService = async (data: LoginAdminDTO) => {
    if (!data.email || !data.password) {
        throw new Error("Email and password can't be empty. ");
    }

    const admin = await getAdminByEmail(data.email);
    if (!admin) {
        throw new Error("Invalid Email or Password. ");
    }

    const hashedPassword = await bcrypt.compare(admin.password, data.password);
    if (!hashedPassword) {
        throw new Error("Invalid Email or Password. ");
    }

    const token = jwt.sign(
        {
            admin_id: admin.admin_id,
            email: data.email
        },
        process.env.JWT_SECRET as string,
        {
            expiresIn: "1d"
        }
    );

    return {
        token,
        admin: {
            admin_id: admin.admin_id,
            name: admin.name,
            email: admin.email
        }
    }
}

export {createAdminService, loginAdminService}