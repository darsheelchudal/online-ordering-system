import {createOrderItem, createOrders, getAllOrdersWithDetails, getCustomerOrdersWithDetails, assignDeliveryPerson} from "../repository/ordersRepository.js";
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

        // Validate stock and calculate total
        for (const item of data.items) {
            const productRes = await client.query(`SELECT * FROM product WHERE product_id = $1 FOR UPDATE`, [item.product_id]);
            const product = productRes.rows[0];

            if (!product) {
                throw new Error(`Product with ID ${item.product_id} not found.`);
            }

            const currentStock = Number(product.stockquantity ?? product.stockQuantity ?? 0);
            if (currentStock < item.quantity) {
                throw new Error(`Insufficient stock for "${product.name}". Available: ${currentStock}, requested: ${item.quantity}.`);
            }

            const itemTotal = Number(product.price) * item.quantity;
            total_price += itemTotal;

            itemsToInsert.push({
                product_id: item.product_id,
                quantity: item.quantity,
                price: Number(product.price),
            });
        }

        // Create Order
        const orders = await createOrders(client, {
            customer_id: customer_id,
            total_amount: total_price,
            payment_type: data.payment_type || "cash_on_delivery",
            payment_status: data.payment_status || "pending",
            delivery_address: data.delivery_address,
            delivery_lat: data.delivery_lat,
            delivery_lon: data.delivery_lon
        });

        // Create OrderItems & Decrement Stock
        for (const item of itemsToInsert) {
            await createOrderItem(client, orders.order_id, item.product_id, item.quantity, item.price);
            await client.query(
                `UPDATE product SET stockquantity = stockquantity - $1 WHERE product_id = $2`,
                [item.quantity, item.product_id]
            );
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

const getCustomerOrdersService = async (customer_id: number) => {
    return await getCustomerOrdersWithDetails(customer_id);
}

const assignDeliveryPersonService = async (order_id: number, deliveryPerson_id: number) => {
    return await assignDeliveryPerson(order_id, deliveryPerson_id);
}

export {createOrdersService, getAllOrdersService, getCustomerOrdersService, assignDeliveryPersonService}