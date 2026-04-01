import type {CreatePaymentDTO} from "../types/payment.types.js";

import {pool} from "../config/dbConnection.js";
import {getOrderById} from "../repository/ordersRepository.js";

// customer_id: number,
//     order_id: number,
//     amount: number,
//     payment_method: string,
//     status: string,
//     transaction_id?: string,


const createPaymentService = async (customer_id: number, data: CreatePaymentDTO) => {
    const client = await pool.connect();

    try {
        client.query(`BEGIN`);

        const order = await getOrderById(data.order_id);
        if (!order) {
            throw new Error("Order Not Found. ");
        }

        if(order)
    } catch (err) {

    }
}