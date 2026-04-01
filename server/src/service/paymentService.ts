import type {CreatePaymentDTO} from "../types/payment.types.js";

import {pool} from "../config/dbConnection.js";
import {getOrderById} from "../repository/ordersRepository.js";
import {createPayment, updateOrderPaymentStatus} from "../repository/paymentRepository.js";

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

        if (order.customer_id !== customer_id) {
            throw new Error("Unauthorized. ");
        }

        if (order.payment_status === "PAID") {
            throw new Error("Already paid. ");
        }

        let paymentStatus = "PENDING";
        let transactionId: string | undefined = undefined;
        // stimulate payment logic
        if (data.payment_method === "ONLINE") {
            paymentStatus = "PAID";
            transactionId = "TXN_" + Date.now();
        }

        if (data.payment_method === "COD") {
            paymentStatus = "PENDING";
        }

        // Create a Payment Method
        const payment = await createPayment(client, {
            customer_id: customer_id,
            order_id: order.order_id,
            amount: order.total_amount,
            payment_method: data.payment_method,
            status: paymentStatus,
            ...(transactionId ? {transaction_id: transactionId} : {})
        });


        // Update an Order
        await updateOrderPaymentStatus(client, order.order_id, paymentStatus);

        await client.query(`COMMIT`);

        return payment;
    } catch (err) {
        await client.query(`ROLLBACK`);
        throw new Error((err as Error).message)
    } finally {
        client.release();
    }
}

export {createPaymentService}