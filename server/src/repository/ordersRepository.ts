import {pool} from "../config/dbConnection.js";
import type {Orders, CreateOrderDTO} from "../types/orders.types.js";

const createOrders = async (client: any, data: {
    customer_id: number,
    total_amount: number,
    delivery_address: string,
    delivery_lat: number,
    delivery_lon: number
}) => {
    const result = await client.query(`INSERT INTO orders(customer_id, total_amount, delivery_address, delivery_lat,
                                                          delivery_lon)
                                       VALUES ($1,
                                               $2, $3, $4,
                                               $5) RETURNING *`, [data.customer_id, data.total_amount, data.delivery_address, data.delivery_lat, data.delivery_lon]);
    return result.rows[0];
}

const createOrderItem = async (client: any, order_id: number, product_id: number, quantity: number, price: number) => {
    const total_price = quantity * price;

    const result = await client.query(`INSERT INTO orderItem(order_id, product_id, quantity, price, total_price)
                                       VALUES ($1, $2, $3,
                                               $4,
                                               $5) RETURNING *`, [order_id, product_id, quantity, price, total_price]);
    return result.rows;
}


export {createOrders, createOrderItem}

// export interface Orders {
//     order_id: number;
//     customer_id: number;
//     admin_id?: number;
//     deliveryPerson_id?: number;
//     order_date: Date;
//     total_amount: number;
//     status: string;
//     payment_type: string;
//     payment_status: string;
//     delivery_address: string;
//     delivery_lat?: number;
//     delivery_lon?: number;
//     created_at: number;
//     updated_at: number
// }
//
// export interface CreateOrderDTO {
//     orders: {
//         product_id: number;
//         quantity: number;
//     }[]
//     payment_type: string;
//     delivery_address: string;
//     delivery_lat: number;
//     delivery_lon: number;
// }
