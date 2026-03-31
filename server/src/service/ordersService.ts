import {createOrders, createOrderItem} from "../repository/ordersRepository.js";
import {pool} from "../config/dbConnection.js";
import type {CreateOrderDTO} from "../types/orders.types.js";
import {getProductById} from "../repository/productRepository.js";
import type {Product} from "../types/product.types.js";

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

            itemsToInsert.push({product_id: item.product_id, quantity: item.quantity, price: product.price})
        }

        // customer_id: number,
        //     total_amount: number,
        //     delivery_address: string,
        //     delivery_lat: number,
        //     delivery_lon: number
        // Create an Order
        const order = await createOrders(client, {
            customer_id: customer_id,
            total_amount: total_price,
            payment_type: data.payment_type,
            delivery_address: data.delivery_address,
            delivery_lat: data.delivery_lat,
            delivery_lon: data.delivery_lon
        })
    } catch (err) {
        throw new Error((err as Error).message);
    }
}