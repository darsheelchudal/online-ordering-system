import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

import {createAdmin, getAdminByEmail, getDashboardMetrics} from "../repository/adminRepository.js";
import type {Admin, CreateAdminDTO, LoginAdminDTO} from "../types/admin.types.js";

const SALT_ROUNDS = 10;

const createAdminService = async (data: CreateAdminDTO): Promise<Admin> => {
    if (!data.name || !data.email || !data.password) {
        throw new Error("All fields are required. ");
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

    const matchPassword = await bcrypt.compare(data.password, admin.password);
    if (!matchPassword) {
        throw new Error("Invalid Email or Password. ");
    }

    const token = jwt.sign(
        {
            admin_id: admin.admin_id,
            email: data.email,
            role: "ADMIN"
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

const googleLoginAdminService = async (data: { email: string; name?: string }) => {
    if (!data.email) {
        throw new Error("Email is required for Google login.");
    }

    let admin = await getAdminByEmail(data.email);
    if (!admin) {
        // Automatically create a new admin if they login with Google
        admin = await createAdmin({
            name: data.name || data.email.split("@")[0],
            email: data.email,
            password: "" // Empty password for OAuth users
        });
    }

    const token = jwt.sign(
        {
            admin_id: admin.admin_id,
            email: admin.email,
            role: "ADMIN"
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

const getDashboardMetricsService = async () => {
    return await getDashboardMetrics();
};

export {createAdminService, loginAdminService, googleLoginAdminService, getDashboardMetricsService};