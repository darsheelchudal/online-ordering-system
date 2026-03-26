import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

import {getCustomerByEmail, createCustomer} from "../repository/customerRepository.js";
import type {Customer, CreateCustomerDTO, LoginCustomerDTO, JWTPayload} from "../types/customer.types.js";

dotenv.config();
const SALT_ROUNDS = 10;

// The Service's Job: Logic and Security (Hashing/Signing).

const registerCustomerService = async (data: CreateCustomerDTO): Promise<Customer> => {
    if (!data.name || !data.email || !data.password) {
        throw new Error("Name, Email and Password are required. ");
    }

    // Check Duplicate Email
    const existingCustomer = await getCustomerByEmail(data.email);
    if (existingCustomer) {
        throw new Error("User with this Email already exists. ");
    }

    // Hash Password
    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS)

    const result = await createCustomer({...data, password: hashedPassword});
    return result;
}


const loginCustomerService = async (data: LoginCustomerDTO): Promise<{ token: string, customer: JWTPayload }> => {
    const {email, password} = data;

    if (!email || !password) {
        throw new Error("Email or Password can't be empty. ");
    }

    const customer = await getCustomerByEmail(email);
    if (!customer) {
        throw new Error("Invalid Email or Password.");
    }

    // Compare password
    // bcrypt.hash(plainTextPassword, hashedStoredPassword)
    const isMatchPassword = await bcrypt.compare(password, customer.password);
    if (!isMatchPassword) {
        throw new Error("Invalid Email or Password.");
    }

    // Generate Token
    // jwt.sign(payload, secretKey, options);
    const token = jwt.sign(
        {
            customer_id: customer.customer_id,
            email: customer.email,
        },
        process.env.JWT_SECRET as string,
        {
            expiresIn: "1d",
        }
    )

    return { // return basically hands the object back to the controller
        token, customer: {
            customer_id: customer.customer_id,
            name: customer.name,
            email: customer.email
        }
    }

}

export {registerCustomerService, loginCustomerService}