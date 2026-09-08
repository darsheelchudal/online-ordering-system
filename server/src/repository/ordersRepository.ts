import {pool} from "../config/dbConnection.js";
import type {PoolClient} from "pg";
import type {Orders, CreateOrderDTO} from "../types/orders.types.js";

const getOrderById = async (id: number): Promise<Orders> => {
    const result = await pool.query(`SELECT *
                                     FROM orders
                                     WHERE order_id = $1`, [id]);
    return result.rows[0];
}


const createOrders = async (client: PoolClient, data: {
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

const createOrderItem = async (client: PoolClient, order_id: number, product_id: number, quantity: number, price: number): Promise<any[]> => {
    const result = await client.query(`INSERT INTO orderItem(order_id, product_id, quantity, price)
                                       VALUES ($1, $2, $3, $4) RETURNING *`, [order_id, product_id, quantity, price]);
    return result.rows;
}

const getAllOrdersWithDetails = async (): Promise<any[]> => {
    const ordersResult = await pool.query(`
        SELECT o.*, 
               c.name AS customer_name, c.email AS customer_email, c.phone AS customer_phone,
               d.name AS delivery_person_name, d.phone AS delivery_person_phone,
               o.deliveryperson_id, d.current_lat AS deliveryperson_current_lat, d.current_lon AS deliveryperson_current_lon
        FROM orders o
        LEFT JOIN customer c ON o.customer_id = c.customer_id
        LEFT JOIN deliveryPerson d ON o.deliveryperson_id = d.deliveryperson_id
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
             d.name AS delivery_person_name, d.phone AS delivery_person_phone,
                         d.current_lat AS deliveryperson_current_lat, d.current_lon AS deliveryperson_current_lon,
                         CASE WHEN d.current_lat IS NULL OR d.current_lon IS NULL THEN NULL ELSE
                             6371 * 2 * ASIN(SQRT(POWER(SIN(RADIANS(d.current_lat - o.delivery_lat) / 2), 2) + COS(RADIANS(o.delivery_lat)) * COS(RADIANS(d.current_lat)) * POWER(SIN(RADIANS(d.current_lon - o.delivery_lon) / 2), 2)))
                         END AS deliveryperson_distance_km,
                         CASE WHEN d.current_lat IS NULL OR d.current_lon IS NULL THEN NULL ELSE
                             GREATEST(1, CEIL((6371 * 2 * ASIN(SQRT(POWER(SIN(RADIANS(d.current_lat - o.delivery_lat) / 2), 2) + COS(RADIANS(o.delivery_lat)) * COS(RADIANS(d.current_lat)) * POWER(SIN(RADIANS(d.current_lon - o.delivery_lon) / 2), 2)))) / 25 * 60))
                         END AS deliveryperson_eta_minutes
        FROM orders o
        LEFT JOIN deliveryPerson d ON o.deliveryperson_id = d.deliveryperson_id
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
        SET deliveryperson_id = $1, status = 'assigned', updated_at = CURRENT_TIMESTAMP
        WHERE order_id = $2
        RETURNING *
    `, [deliveryPerson_id, order_id]);
    return result.rows[0] || null;
}

const getDeliveryOrders = async (deliveryperson_id: number): Promise<any[]> => {
    const result = await pool.query(`
        SELECT o.*, c.name AS customer_name, c.phone AS customer_phone
        FROM orders o
        JOIN customer c ON c.customer_id = o.customer_id
        WHERE o.deliveryperson_id = $1
        ORDER BY o.order_id DESC
    `, [deliveryperson_id]);
    return result.rows;
};

const updateDeliveryOrderStatus = async (order_id: number, deliveryperson_id: number, status: string): Promise<Orders | null> => {
    const result = await pool.query(`
        UPDATE orders SET status = $1::text, deliveryperson_id = CASE WHEN $1::text = 'rejected' THEN NULL ELSE deliveryperson_id END, updated_at = CURRENT_TIMESTAMP
        WHERE order_id = $2 AND deliveryperson_id = $3
        RETURNING *
    `, [status, order_id, deliveryperson_id]);
    return result.rows[0] || null;
};

const deletePaymentsForOrder = async (client: PoolClient, order_id: number): Promise<void> => {
    await client.query(`DELETE FROM payment WHERE order_id = $1`, [order_id]);
};

const deleteOrder = async (client: PoolClient, order_id: number): Promise<Orders | null> => {
    const result = await client.query(`DELETE FROM orders
                                       WHERE order_id = $1
                                       RETURNING *`, [order_id]);
    return result.rows[0] || null;
};

const getCustomerOrderForUpdate = async (client: PoolClient, order_id: number, customer_id: number): Promise<Orders | null> => {
    const result = await client.query(`SELECT * FROM orders
                                       WHERE order_id = $1 AND customer_id = $2
                                       FOR UPDATE`, [order_id, customer_id]);
    return result.rows[0] || null;
};

const getOrderItemsForUpdate = async (client: PoolClient, order_id: number): Promise<{product_id: number; quantity: number}[]> => {
    const result = await client.query(`SELECT product_id, quantity
                                       FROM orderItem
                                       WHERE order_id = $1`, [order_id]);
    return result.rows;
};

const restoreOrderStock = async (client: PoolClient, items: {product_id: number; quantity: number}[]): Promise<void> => {
    for (const item of items) {
        await client.query(`UPDATE product
                            SET stockquantity = stockquantity + $1,
                                updated_at = CURRENT_TIMESTAMP
                            WHERE product_id = $2`, [item.quantity, item.product_id]);
    }
};

const cancelOrder = async (client: PoolClient, order_id: number): Promise<Orders | null> => {
    const result = await client.query(`UPDATE orders
                                       SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
                                       WHERE order_id = $1
                                       RETURNING *`, [order_id]);
    return result.rows[0] || null;
};

export {createOrders, createOrderItem, getOrderById, getAllOrdersWithDetails, getCustomerOrdersWithDetails, assignDeliveryPerson, getDeliveryOrders, updateDeliveryOrderStatus, deletePaymentsForOrder, deleteOrder, getCustomerOrderForUpdate, getOrderItemsForUpdate, restoreOrderStock, cancelOrder}

