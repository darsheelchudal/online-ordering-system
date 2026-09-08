import {pool} from "../config/dbConnection.js";
import type {Admin, CreateAdminDTO, LoginAdminDTO} from "../types/admin.types.js";

const getAdminByEmail = async (email: string): Promise<Admin | null> => {
    const result = await pool.query(`SELECT *
                                     FROM admin
                                     WHERE email = $1`, [email]);
    return result.rows[0] || null;
}


const createAdmin = async (data: CreateAdminDTO): Promise<Admin> => {
    const result = await pool.query(`INSERT INTO admin(name, email, password)
                                     VALUES ($1, $2, $3) RETURNING *`, [data.name, data.email, data.password]);
    return result.rows[0];
}

const getDashboardMetrics = async () => {
    const [customers, orders, products, categories, collection, lowStock, recent] = await Promise.all([
        pool.query(`SELECT COUNT(*)::int AS count FROM customer`),
        pool.query(`SELECT COUNT(*)::int AS count FROM orders`),
        pool.query(`SELECT COUNT(*)::int AS count FROM product`),
        pool.query(`SELECT COUNT(*)::int AS count FROM category`),
        pool.query(`SELECT COALESCE(SUM(total_amount), 0)::float AS total FROM orders WHERE LOWER(status) <> 'cancelled' AND LOWER(payment_status) <> 'paid'`),
        pool.query(`SELECT COUNT(*)::int AS count FROM product WHERE stockquantity <= 5`),
        pool.query(`
                 SELECT o.*, c.name AS customer_name, c.email AS customer_email,
                     d.name AS delivery_person_name, d.phone AS delivery_person_phone,
                     d.current_lat AS deliveryperson_current_lat, d.current_lon AS deliveryperson_current_lon
            FROM orders o 
            LEFT JOIN customer c ON o.customer_id = c.customer_id 
                 LEFT JOIN deliveryPerson d ON o.deliveryperson_id = d.deliveryperson_id
            ORDER BY o.order_id DESC LIMIT 6
        `)
    ]);

    return {
        totalCustomers: customers.rows[0]?.count || 0,
        totalOrders: orders.rows[0]?.count || 0,
        totalProducts: products.rows[0]?.count || 0,
        totalCategories: categories.rows[0]?.count || 0,
        moneyToCollect: collection.rows[0]?.total || 0,
        lowStockProducts: lowStock.rows[0]?.count || 0,
        recentOrders: recent.rows || []
    };
};

export {getAdminByEmail, createAdmin, getDashboardMetrics};