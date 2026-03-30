import {pool} from "../config/dbConnection.js";
import {createOrders, createOrderItem} from "../repository/ordersRepository.js";
import type {Orders, CreateOrderDTO, OrderItem} from "../types/orders.types.js";
import {getCustomerByEmail} from "../repository/customerRepository.js";
import {getProductById} from "../repository/productRepository.js";

const createOrdersService = async (customer_id: number, data: CreateOrderDTO) => {

    const client = await pool.connect();
    try {
        await client.query(`BEGIN`);

        let total = 0;
        const itemsToInsert = [];

        // validate Products + calculate total
        for (const item of data.items) {
            const product = await getProductById(item.product_id);
            if (!product) {
                throw new Error(`Product with the ID ${item.product_id} not found.`);
            }

            if (item.quantity > 0) {
                const itemTotal = product.price * item.quantity;
                total += itemTotal;

                itemsToInsert.push({
                    product_id: product.product_id,
                    quantity: item.quantity,
                    price: product.price,
                    total_price: itemTotal
                })
            }
        }

        // Create an Order
        const order = await createOrders(customer_id, total, client);

        // Create OrderItems
        for (const item of itemsToInsert) {
            await createOrderItem(order.order_id, order.product_id, item.quantity, item.price, item.total_price, client);
        }

        await client.query(`COMMIT`);
        return order;
    } catch (err) {
        await client.query(`ROLLBACK`);
        throw new Error((err as Error).message);
    } finally {
        client.release();
    }
}