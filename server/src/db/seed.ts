import { pool } from "../config/dbConnection.js";
import bcrypt from "bcryptjs";

export async function runSeed() {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        console.log("Seeding product-oriented database...");

        // 1. Ensure required columns exist
        await client.query(`
            CREATE TABLE IF NOT EXISTS supplier (
                supplier_id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255),
                password VARCHAR(255),
                phone VARCHAR(50),
                address TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS category (
                category_id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                image_url TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS product (
                product_id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                price NUMERIC(10,2) NOT NULL,
                stockquantity INT DEFAULT 0,
                description TEXT,
                category_id INT REFERENCES category(category_id) ON DELETE SET NULL,
                supplier_id INT REFERENCES supplier(supplier_id) ON DELETE SET NULL,
                image_url TEXT,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS customer (
                customer_id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                address TEXT,
                phone VARCHAR(50),
                is_active BOOLEAN DEFAULT TRUE,
                wallet_balance NUMERIC(10,2) DEFAULT 0.00,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS deliveryperson (
                deliveryperson_id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                phone VARCHAR(50),
                email VARCHAR(255),
                vehicle_type VARCHAR(50) DEFAULT 'van',
                status VARCHAR(50) DEFAULT 'available',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS orders (
                order_id SERIAL PRIMARY KEY,
                customer_id INT REFERENCES customer(customer_id) ON DELETE CASCADE,
                total_amount NUMERIC(10,2) NOT NULL,
                status VARCHAR(50) DEFAULT 'pending',
                payment_type VARCHAR(50) DEFAULT 'cash_on_delivery',
                payment_status VARCHAR(50) DEFAULT 'pending',
                delivery_address TEXT,
                delivery_lat NUMERIC(10,6),
                delivery_lon NUMERIC(10,6),
                deliveryperson_id INT REFERENCES deliveryperson(deliveryperson_id) ON DELETE SET NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS orderitem (
                order_item_id SERIAL PRIMARY KEY,
                order_id INT REFERENCES orders(order_id) ON DELETE CASCADE,
                product_id INT REFERENCES product(product_id) ON DELETE CASCADE,
                quantity INT NOT NULL,
                price NUMERIC(10,2) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS admin (
                admin_id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            ALTER TABLE deliveryperson ADD COLUMN IF NOT EXISTS email VARCHAR(255);
            ALTER TABLE deliveryperson ADD COLUMN IF NOT EXISTS password VARCHAR(255);
            ALTER TABLE deliveryperson ADD COLUMN IF NOT EXISTS vehicle_type VARCHAR(50) DEFAULT 'van';
            ALTER TABLE deliveryperson ADD COLUMN IF NOT EXISTS current_lat NUMERIC(10,6);
            ALTER TABLE deliveryperson ADD COLUMN IF NOT EXISTS current_lon NUMERIC(10,6);
            ALTER TABLE category ADD COLUMN IF NOT EXISTS image_url TEXT;
            ALTER TABLE product ADD COLUMN IF NOT EXISTS image_url TEXT;
            ALTER TABLE orderitem ADD COLUMN IF NOT EXISTS total_price NUMERIC(10,2);
        `);

        // 2. Insert Suppliers
        const supplierRes = await client.query(`
            INSERT INTO supplier (name, email, phone, address)
            VALUES 
                ('Global Tech Logistics', 'suppliers@globaltech.com', '+1-800-555-9000', '500 Innovation Way, Silicon Park'),
                ('Lifestyle & Fashion Co.', 'orders@lifestyleco.com', '+1-800-555-9022', '120 Fashion Blvd, Metro City')
            ON CONFLICT DO NOTHING
            RETURNING supplier_id;
        `);

        // 3. Insert Product Categories
        await client.query(`
            INSERT INTO category (name, description, image_url)
            VALUES 
                ('Electronics & Gadgets', 'Headphones, smartwatches, mechanical keyboards, and tech gear', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop'),
                ('Fashion & Apparel', 'Premium streetwear, leather accessories, and footwear', 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&auto=format&fit=crop'),
                ('Home & Living', 'Smart desk lamps, ergonomic furniture, and home decor', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop'),
                ('Beauty & Personal Care', 'Organic skincare sets, botanical oils, and wellness items', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop'),
                ('Sports & Fitness', 'Running shoes, insulated tumblers, and fitness equipment', 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600&auto=format&fit=crop')
            ON CONFLICT DO NOTHING;
        `);

        // 4. Insert Delivery Persons
        const deliveryHash = await bcrypt.hash("delivery123", 10);
        await client.query(`
            INSERT INTO deliveryperson (name, phone, email, password, vehicle_type, status)
            VALUES
                ('Alex Vance', '+1-555-0144', 'alex@fastdelivery.com', $1, 'van', 'available'),
                ('Sam Rivera', '+1-555-0188', 'sam@fastdelivery.com', $1, 'scooter', 'busy')
            ON CONFLICT DO NOTHING;
        `, [deliveryHash]);
                await client.query(`
                        UPDATE deliveryperson
                        SET password = $1
                        WHERE email IN ('alex@fastdelivery.com', 'sam@fastdelivery.com')
                            AND (password IS NULL OR password = '')
                `, [deliveryHash]);

        // 6. Insert Admin Account
        const adminHash = await bcrypt.hash("admin123", 10);
        await client.query(`
            INSERT INTO admin (name, email, password)
            VALUES ('System Admin', 'admin@ordering.com', $1)
            ON CONFLICT (email) DO NOTHING;
        `, [adminHash]);

        // 7. Insert Demo Customer & Orders
        const customerHash = await bcrypt.hash("password123", 10);
        const custRes = await client.query(`
            INSERT INTO customer (name, email, password, address, phone)
            VALUES ('John Customer', 'john@example.com', $1, '742 Evergreen Terrace, Metro City', '+1-555-0199')
            ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
            RETURNING customer_id;
        `, [customerHash]);

        const custId = custRes.rows[0]?.customer_id || 1;

        const orderRes = await client.query(`
            INSERT INTO orders (customer_id, total_amount, status, payment_type, payment_status, delivery_address, delivery_lat, delivery_lon)
            VALUES 
                ($1, 14998.00, 'delivered', 'cash_on_delivery', 'paid', '742 Evergreen Terrace', 27.7172, 85.3240),
                ($1, 4299.00, 'pending', 'online', 'paid', '742 Evergreen Terrace', 27.7172, 85.3240)
            RETURNING order_id;
        `, [custId]);

        if (orderRes.rows.length > 0) {
            const order1Id = orderRes.rows[0].order_id;
            const pRes = await client.query("SELECT product_id, price FROM product LIMIT 2");
            if (pRes.rows.length > 0) {
                const prod1 = pRes.rows[0];
                const prod2 = pRes.rows[1] || pRes.rows[0];
                const p1Price = Number(prod1.price);
                const p2Price = Number(prod2.price);
                await client.query(`
                    INSERT INTO orderitem (order_id, product_id, quantity, price)
                    VALUES 
                        ($1, $2, 1, $3::numeric),
                        ($1, $4, 1, $5::numeric)
                    ON CONFLICT DO NOTHING;
                `, [order1Id, prod1.product_id, p1Price, prod2.product_id, p2Price]);
            }
        }

        await client.query("COMMIT");
        console.log("Product-oriented database seeded successfully!");
        return { success: true, message: "Database seeded successfully with product categories (Electronics, Fashion, Home, Beauty, Fitness)." };
    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Seeding failed:", error);
        throw error;
    } finally {
        client.release();
    }
}
