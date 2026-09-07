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

const getAllOrdersWithDetails = async (): Promise<any[]> => {
    const ordersResult = await pool.query(`
        SELECT o.*, 
               c.name AS customer_name, c.email AS customer_email, c.phone AS customer_phone,
               d.name AS delivery_person_name, d.phone AS delivery_person_phone
        FROM orders o
        LEFT JOIN customer c ON o.customer_id = c.customer_id
        LEFT JOIN deliveryPerson d ON o.deliveryPerson_id = d.deliveryPerson_id
        ORDER BY o.order_id DESC
    `);
    
    const itemsResult = await pool.query(`
        SELECT oi.*, p.name AS product_name, p.image_url
        FROM orderItem oi
        JOIN product p ON oi.product_id = p.product_id
    `);
    
    const orders = ordersResult.rows;
    const items = itemsResult.rows;
    
    return orders.map(order => ({
        ...order,
        items: items.filter((item: any) => item.order_id === order.order_id)
    }));
}

const getCustomerOrdersWithDetails = async (customer_id: number): Promise<any[]> => {
    const ordersResult = await pool.query(`
        SELECT o.*,
               d.name AS delivery_person_name, d.phone AS delivery_person_phone
        FROM orders o
        LEFT JOIN deliveryPerson d ON o.deliveryPerson_id = d.deliveryPerson_id
        WHERE o.customer_id = $1
        ORDER BY o.order_id DESC
    `, [customer_id]);

    const itemsResult = await pool.query(`
        SELECT oi.*, p.name AS product_name, p.image_url
        FROM orderItem oi
        JOIN product p ON oi.product_id = p.product_id
        WHERE oi.order_id IN (SELECT order_id FROM orders WHERE customer_id = $1)
    `, [customer_id]);

    return ordersResult.rows.map(order => ({
        ...order,
        items: itemsResult.rows.filter((item: any) => item.order_id === order.order_id)
    }));
}

const assignDeliveryPerson = async (order_id: number, deliveryPerson_id: number): Promise<Orders | null> => {
    const result = await pool.query(`
        UPDATE orders
        SET deliveryPerson_id = $1, status = 'assigned', updated_at = CURRENT_TIMESTAMP
        WHERE order_id = $2
        RETURNING *
    `, [deliveryPerson_id, order_id]);
    return result.rows[0] || null;
}

export {createOrders, createOrderItem, getOrderById, getAllOrdersWithDetails, getCustomerOrdersWithDetails, assignDeliveryPerson}

