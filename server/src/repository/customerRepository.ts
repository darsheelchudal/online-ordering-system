import {pool} from "../config/dbConnection.js";
import type {Customer, CreateCustomerDTO, LoginCustomerDTO} from "../types/customer.types.js";


const getCustomerByEmail = async (email: string): Promise<Customer | null> => {
    const result = await pool.query(`SELECT *
                                     FROM customer
                                     WHERE email = $1`, [email])
    return result.rows[0];
}


const createCustomer = async (data: CreateCustomerDTO): Promise<Customer> => {
    const result = await pool.query(`INSERT INTO customer(name, email,password, address, phone)
                                     VALUES ($1, $2, $3, $4,
                                             $5) RETURNING *`, [data.name, data.email, data.password, data.address, data.phone]);
    return result.rows[0];
}

export {getCustomerByEmail, createCustomer}