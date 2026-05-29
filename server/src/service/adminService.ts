import bcrypt from "bcryptjs";
import jwt, {type Jwt} from "jsonwebtoken";
import dotenv from "dotenv";
import axios from "axios";

import {createAdmin, getAdminByEmail} from "../repository/adminRepository.js";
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

const googleLoginAdminService = async (googleAccessToken: string) => {
    try {
        // 1. Verify the access token integrity with Google's API
        const tokenInfoResponse = await axios.get(`https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${googleAccessToken}`);
        const tokenInfo = tokenInfoResponse.data;

        // Security Check: Ensure the token belongs to your Google Client ID setup
        if (tokenInfo.aud !== process.env.GOOGLE_CLIENT_ID) {
            throw new Error("Token ID mismatch, Unauthorized Access. ");
        }

        // 2. Fetch the actual user profile information from Google
        const profileResponse = await axios.get(`https://www.googleapis.com/oauth2/v3/userinfo`, {
            headers: {Authorization: `Bearer ${googleAccessToken}`}
        })
        const {email, name} = profileResponse.data;

        let admin = await getAdminByEmail(email);

        if (!admin) {
            // Auto-register user as an Admin if they don't exist yet
            const randomDummyPassword = Math.random().toString(36).substring(2, 15);
            const hashedDummyPassword = await bcrypt.hash(randomDummyPassword, SALT_ROUNDS);

            admin = await createAdmin({
                name: name,
                email: email,
                password: hashedDummyPassword
            })
        }


        // 4. Issue your application's regular JWT token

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
        )

        // Return exact structure matching your login controller response schema

        return {
            token,
            admin: {
                admin_id: admin.admin_id,
                name: admin.name,
                email: admin.email
            }
        }
    } catch (err: any) {
        console.log("Google Service Error", err.response?.data || err.message)
    }
}

export {createAdminService, loginAdminService, googleLoginAdminService}