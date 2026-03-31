import {createOrders, createOrderItem} from "../repository/ordersRepository.js";
import {pool} from "../config/dbConnection.js";
import type {CreateOrderDTO} from "../types/orders.types.js";
import {getProductById} from "../repository/productRepository.js";
import type {Product} from "../types/product.types.js";
import {it} from "node:test";

const createOrdersService = async (
    customer_id: number,
    data: CreateOrderDTO
) => {
    const client = await pool.connect();

    try {
        await client.query(`BEGIN`);

        let total;
        let itemToInsert = [];

        // validate products + calculate total
        for (const item of data.items) {
            const product = await getProductById(item.product_id);

            if (!product) {
                console.log(`Product ${item.product_id} Not Found. `);
            }

            const itemTotal = product.price + item.quantity;
            total += itemTotal;

            itemToInsert.push({product_id: product?.product_id, quantity: item.quantity, price: product?.price})
        }

        // Create Orders
        const order = await createOrders(client, {
            customer_id,
            total_amount: total,
            payment_type: data.payment_type,
            delivery_address: data.delivery_address,
            delivery_lat: data.delivery_lat,
            delivery_lon: data.delivery_lon
        })

        // Create OrdersItem
        for (const item of itemToInsert) {
            const orderItem = await createOrderItem(client, order.order_id, item.product_id, item.quantity, item.price)
            return orderItem;
        }

        // Add the changes to the Persistent Storage only if all the steps matches.
        await client.query(`COMMIT`);

        return order;
    } catch (err) {
        await client.query(`ROLLBACK`);
        throw new Error((err as Error).message);
    } finally {
        client.release();
    }
}