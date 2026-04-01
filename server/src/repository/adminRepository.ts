import {pool} from "../config/dbConnection.js";
import type {Admin, CreateAdminDTO, LoginAdminDTO} from "../types/admin.types.js";

const getAdminByEmail = async (email: string): Promise<Admin | null> => {
    const result = await pool.query(`SELECT *
                                     FROM admin
                                     WHERE email = $1`, [email]);
    return result.rows[0] || null;
}


const createAdmin = async (data: CreateAdminDTO): Promise<Admin> => {
    const result = await pool.query(`INSERT INTO admin(name, email, password)
                                     VALUES ($1, $2, $3) RETURNING *`, [data.name, data.email, data.password]);
    return result.rows[0];
}


export {getAdminByEmail, createAdmin};