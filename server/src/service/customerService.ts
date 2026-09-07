import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

import {getCustomerByEmail, createCustomer} from "../repository/customerRepository.js";
import type {Customer, CreateCustomerDTO, LoginCustomerDTO, JWTPayload} from "../types/customer.types.js";

dotenv.config();
const SALT_ROUNDS = 10;

// The Service's Job: Logic and Security (Hashing/Signing).

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,15}$/;

const registerCustomerService = async (data: CreateCustomerDTO): Promise<Customer> => {
    if (!data.name || !data.name.trim()) {
        const error = new Error("Full name is required.");
        (error as any).statusCode = 400;
        throw error;
    }

    if (data.name.trim().length < 2) {
        const error = new Error("Full name must be at least 2 characters.");
        (error as any).statusCode = 400;
        throw error;
    }

    if (!data.email || !data.email.trim()) {
        const error = new Error("Email address is required.");
        (error as any).statusCode = 400;
        throw error;
    }

    const cleanEmail = data.email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
        const error = new Error("Please enter a valid email address.");
        (error as any).statusCode = 400;
        throw error;
    }

    if (!data.password) {
        const error = new Error("Password is required.");
        (error as any).statusCode = 400;
        throw error;
    }

    if (data.password.length < 6) {
        const error = new Error("Password must be at least 6 characters long.");
        (error as any).statusCode = 400;
        throw error;
    }

    if (!data.address || !data.address.trim()) {
        const error = new Error("Delivery address is required.");
        (error as any).statusCode = 400;
        throw error;
    }

    if (!data.phone || !data.phone.trim()) {
        const error = new Error("Phone number is required.");
        (error as any).statusCode = 400;
        throw error;
    }

    if (!PHONE_REGEX.test(data.phone.trim())) {
        const error = new Error("Please enter a valid phone number (7 to 15 digits).");
        (error as any).statusCode = 400;
        throw error;
    }

    // Check Duplicate Email
    const existingCustomer = await getCustomerByEmail(cleanEmail);
    if (existingCustomer) {
        const error = new Error("An account with this email address already exists.");
        (error as any).statusCode = 409;
        throw error;
    }

    // Hash Password
    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

    const result = await createCustomer({
        name: data.name.trim(),
        email: cleanEmail,
        password: hashedPassword,
        address: data.address.trim(),
        phone: data.phone.trim()
    });

    return result;
};

const loginCustomerService = async (data: LoginCustomerDTO): Promise<{ token: string; customer: JWTPayload }> => {
    const { email, password } = data;

    if (!email || !email.trim()) {
        const error = new Error("Email address is required.");
        (error as any).statusCode = 400;
        throw error;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
        const error = new Error("Please enter a valid email address format.");
        (error as any).statusCode = 400;
        throw error;
    }

    if (!password) {
        const error = new Error("Password is required.");
        (error as any).statusCode = 400;
        throw error;
    }

    const customer = await getCustomerByEmail(cleanEmail);
    if (!customer) {
        const error = new Error("Invalid email or password.");
        (error as any).statusCode = 401;
        throw error;
    }

    const isMatchPassword = await bcrypt.compare(password, customer.password);
    if (!isMatchPassword) {
        const error = new Error("Invalid email or password.");
        (error as any).statusCode = 401;
        throw error;
    }

    const token = jwt.sign(
        {
            customer_id: customer.customer_id,
            email: customer.email,
        },
        process.env.JWT_SECRET as string,
        {
            expiresIn: "1d",
        }
    );

    return {
        token,
        customer: {
            customer_id: customer.customer_id,
            name: customer.name,
            email: customer.email,
        },
    };
};

export { registerCustomerService, loginCustomerService };