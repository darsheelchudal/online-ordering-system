import {pool} from "../config/dbConnection.js";
import type {Orders, CreateOrderDTO} from "../types/orders.types.js";

const getOrderById = async (id: number): Promise<Orders> => {
    const result = await pool.query(`SELECT *
                                     FROM orders
                                     WHERE order_id = $1`, [id]);
    return result.rows[0];
}


const createOrders = async (client: any, data: {
    customer_id: number,
    total_amount: number,
    payment_type: string;
    payment_status: string;
    delivery_address: string,
    delivery_lat: number,
    delivery_lon: number
}): Promise<Orders> => {
    const result = await client.query(`INSERT INTO orders(customer_id, total_amount, payment_type, payment_status,
                                                          delivery_address, delivery_lat,
                                                          delivery_lon)
                                       VALUES ($1,
                                               $2, $3, $4,
                                               $5, $6,
                                               $7) RETURNING *`, [data.customer_id, data.total_amount, data.payment_type, data.payment_status, data.delivery_address, data.delivery_lat, data.delivery_lon]);
    return result.rows[0];
}

const createOrderItem = async (client: any, order_id: number, product_id: number, quantity: number, price: number): Promise<CreateOrderDTO> => {
    const result = await client.query(`INSERT INTO orderItem(order_id, product_id, quantity, price)
                                       VALUES ($1, $2, $3,
                                               $4) RETURNING *`, [order_id, product_id, quantity, price]);
    return result.rows;
}


export {createOrders, createOrderItem, getOrderById}

