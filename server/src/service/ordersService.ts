import {createOrderItem, createOrders, getAllOrdersWithDetails, assignDeliveryPerson} from "../repository/ordersRepository.js";
import {pool} from "../config/dbConnection.js";
import type {CreateOrderDTO} from "../types/orders.types.js";
import {getProductById} from "../repository/productRepository.js";

const createOrdersService = async (
    customer_id: number,
    data: CreateOrderDTO
) => {
    const client = await pool.connect();

    try {
        await client.query(`BEGIN`);


        let total_price = 0;
        let itemsToInsert = [];

        // Validate and calculate total
        for (const item of data.items) {
            const product = await getProductById(item.product_id);
            if (!product) {
                throw new Error(`Product with ${item.product_id} Not Found. `);
            }

            const itemTotal = product.price * item.quantity;
            total_price += itemTotal;

            itemsToInsert.push({
                product_id: item.product_id,
                quantity: item.quantity,
                price: product.price,
            });
        }


        // Create an Order
        const orders = await createOrders(client, {
            customer_id: customer_id,
            total_amount: total_price,
            payment_type: data.payment_type,
            payment_status: data.payment_status,
            delivery_address: data.delivery_address,
            delivery_lat: data.delivery_lat,
            delivery_lon: data.delivery_lon
        });

        // Create an OrderItem
        for (const item of itemsToInsert) {
            await createOrderItem(client, orders.order_id, item.product_id, item.quantity, item.price);
        }

        await client.query(`COMMIT`);

        return orders;
    } catch (err) {
        await client.query(`ROLLBACK`);
        throw new Error((err as Error).message);
    } finally {
        client.release();
    }
}

const getAllOrdersService = async () => {
    return await getAllOrdersWithDetails();
}

const assignDeliveryPersonService = async (order_id: number, deliveryPerson_id: number) => {
    return await assignDeliveryPerson(order_id, deliveryPerson_id);
}

export {createOrdersService, getAllOrdersService, assignDeliveryPersonService}