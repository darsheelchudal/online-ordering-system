import {createOrderItem, createOrders, getAllOrdersWithDetails, getCustomerOrdersWithDetails, assignDeliveryPerson, getDeliveryOrders, updateDeliveryOrderStatus, deletePaymentsForOrder, deleteOrder, getCustomerOrderForUpdate, getOrderItemsForUpdate, restoreOrderStock, cancelOrder} from "../repository/ordersRepository.js";
import {pool} from "../config/dbConnection.js";
import type {CreateOrderDTO} from "../types/orders.types.js";
import {isValidCoordinate, haversineDistanceKm} from "../utils/geo.js";

const createOrdersService = async (
    customer_id: number,
    data: CreateOrderDTO
) => {
    const client = await pool.connect();

    try {
        await client.query(`BEGIN`);


        if (!data.items?.length) throw new Error("At least one order item is required.");
        if (!data.delivery_address || !isValidCoordinate(data.delivery_lat, data.delivery_lon)) {
            throw new Error("A valid delivery address and location are required.");
        }
        const customer = await client.query("SELECT customer_id FROM customer WHERE customer_id = $1 AND is_active = TRUE", [customer_id]);
        if (!customer.rows[0]) throw new Error("Customer not found or inactive.");
        let total_price = 0;
        const itemsToInsert: {product_id: number; quantity: number; price: number}[] = [];

        // Validate stock and calculate total
        for (const item of data.items) {
            const productRes = await client.query(`SELECT * FROM product WHERE product_id = $1 FOR UPDATE`, [item.product_id]);
            const product = productRes.rows[0];

            if (!product) {
                throw new Error(`Product with ID ${item.product_id} not found.`);
            }

            if (!Number.isInteger(item.quantity) || item.quantity <= 0) throw new Error("Quantity must be a positive integer.");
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
            payment_type: data.payment_type === "ONLINE" ? "online" : "cash_on_delivery",
            payment_status: "pending",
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

const deleteOrderService = async (order_id: number) => {
    if (!Number.isInteger(order_id) || order_id <= 0) {
        throw new Error("A valid order ID is required.");
    }

    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await deletePaymentsForOrder(client, order_id);
        const deletedOrder = await deleteOrder(client, order_id);
        if (!deletedOrder) throw new Error("Order not found.");
        await client.query("COMMIT");
        return deletedOrder;
    } catch (error) {
        await client.query("ROLLBACK");
        throw new Error((error as Error).message);
    } finally {
        client.release();
    }
};

const cancelCustomerOrderService = async (order_id: number, customer_id: number) => {
    if (!Number.isInteger(order_id) || order_id <= 0) {
        throw new Error("A valid order ID is required.");
    }

    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const order = await getCustomerOrderForUpdate(client, order_id, customer_id);
        if (!order) throw new Error("Order not found.");

        const currentStatus = String(order.status).toLowerCase();
        if (!["pending", "confirmed"].includes(currentStatus)) {
            throw new Error("This order can no longer be cancelled.");
        }

        const items = await getOrderItemsForUpdate(client, order_id);
        await restoreOrderStock(client, items);
        const cancelledOrder = await cancelOrder(client, order_id);
        await client.query("COMMIT");
        return cancelledOrder;
    } catch (error) {
        await client.query("ROLLBACK");
        throw new Error((error as Error).message);
    } finally {
        client.release();
    }
};

const assignDeliveryPersonService = async (order_id: number, deliveryPerson_id: number) => {
    const orderResult = await pool.query("SELECT status FROM orders WHERE order_id = $1", [order_id]);
    if (!orderResult.rows[0]) throw new Error("Order not found.");
    if (!["pending", "confirmed", "assigned"].includes(String(orderResult.rows[0].status).toLowerCase())) {
        throw new Error("Order cannot be assigned in its current status.");
    }
    const available = await pool.query(`SELECT deliveryperson_id
                                        FROM deliveryperson
                                        WHERE deliveryperson_id = $1
                                          AND LOWER(status) = 'available'
                                          AND current_lat IS NOT NULL
                                          AND current_lon IS NOT NULL`, [deliveryPerson_id]);
    if (!available.rows[0]) throw new Error("Delivery person is unavailable or has no current location.");
    return await assignDeliveryPerson(order_id, deliveryPerson_id);
}

const getDeliveryPersonsForOrderService = async (order_id: number) => {
    const orderResult = await pool.query("SELECT delivery_lat, delivery_lon FROM orders WHERE order_id = $1", [order_id]);
    const order = orderResult.rows[0];
    if (!order) throw new Error("Order not found.");
    if (!isValidCoordinate(Number(order.delivery_lat), Number(order.delivery_lon))) {
        throw new Error("Order delivery location is unavailable.");
    }

    const deliveryPeople = await pool.query(`SELECT deliveryperson_id, name, phone, email, vehicle_type,
                                                     current_lat, current_lon, status, updated_at
                                              FROM deliveryperson
                                              WHERE LOWER(status) = 'available'`);
    return deliveryPeople.rows
        .map((person) => ({
            ...person,
            distance_km: person.current_lat == null || person.current_lon == null
                ? null
                : haversineDistanceKm(
                    Number(order.delivery_lat),
                    Number(order.delivery_lon),
                    Number(person.current_lat),
                    Number(person.current_lon)
                )
        }))
        .sort((first, second) => {
            if (first.distance_km === null) return 1;
            if (second.distance_km === null) return -1;
            return first.distance_km - second.distance_km;
        })
        .filter((person) => person.distance_km !== null)
        .slice(0, 2)
        .map((person) => ({
            ...person,
            eta_minutes: person.distance_km == null ? null : Math.max(1, Math.ceil(person.distance_km / 25 * 60))
        }));
};

const getDeliveryOrdersService = async (deliveryperson_id: number) => getDeliveryOrders(deliveryperson_id);

const updateDeliveryOrderStatusService = async (order_id: number, deliveryperson_id: number, status: string) => {
    const transitions: Record<string, string[]> = {
        assigned: ["accepted", "rejected"],
        accepted: ["out_for_delivery"],
        out_for_delivery: ["delivered"]
    };
    const current = await pool.query("SELECT status FROM orders WHERE order_id = $1 AND deliveryperson_id = $2", [order_id, deliveryperson_id]);
    if (!current.rows[0]) throw new Error("Assigned order not found.");
    if (!transitions[current.rows[0].status]?.includes(status)) throw new Error("Invalid delivery status transition.");
    return updateDeliveryOrderStatus(order_id, deliveryperson_id, status);
};

export {createOrdersService, getAllOrdersService, getCustomerOrdersService, deleteOrderService, cancelCustomerOrderService, assignDeliveryPersonService, getDeliveryPersonsForOrderService, getDeliveryOrdersService, updateDeliveryOrderStatusService}