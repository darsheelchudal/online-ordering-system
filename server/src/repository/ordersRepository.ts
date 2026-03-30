import {pool} from "../config/dbConnection.js";
import type {Orders, CreateOrderDTO, OrderItem} from "../types/orders.types.js";

const createOrders = async (customer_id: number, total_amount: number, client: any) => {
    const result = await client.query(`INSERT INTO orders(customer_id, total_amount)
                                       VALUES ($1, $2) RETURNING *`, [customer_id, total_amount]);
    return result.rows[0];
}

const createOrderItem = async (order_id: number, product_id: number, quantity: number, price: number, total_price: number, client: any) => {
    const result = await client.query(`INSERT INTO orderItem(order_id, product_id, quantity, price, total_price)
                                       VALUES ($1, $2, $3,
                                               $4,
                                               $5) RETURNING *`, [order_id, product_id, quantity, price, total_price]);
    return result.rows;
}


export {createOrders, createOrderItem}
