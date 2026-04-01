import {pool} from "../config/dbConnection.js";


const createPayment = async (client: any, data: {
    customer_id: number,
    order_id: number,
    amount: number,
    payment_method: string,
    status: string,
    transaction_id?: string,
}) => {
    const {customer_id, order_id, amount, payment_method, status, transaction_id} = data;

    const result = await client.query(`INSERT INTO payment(customer_id, order_id, amount, payment_method, status, transaction_id)
                                       VALUES ($1, $2, $3, $4, $5, $6)`,)
}