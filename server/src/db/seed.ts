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
                ('Lifestyle & Fashion Co.', 'orders@lifestyleco.com', '+1-800-555-9022', '120 Fashion Blvd, Metro City'),
                ('Gadget Hub Distributors', 'orders@gadgethub.com', '+1-800-555-9044', '88 Circuit Avenue, Silicon Park')
            ON CONFLICT DO NOTHING
            RETURNING supplier_id;
        `);

        // 3. Insert the gadget catalog used by the customer app and dashboard
        await client.query(`
            INSERT INTO category (name, description, image_url)
            SELECT name, description, image_url
            FROM (VALUES
                ('Smartphones', 'Latest smartphones, camera phones, and everyday mobile devices', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop'),
                ('Laptops', 'Ultrabooks, gaming laptops, and productive machines for work and study', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&auto=format&fit=crop'),
                ('Tablets', 'Portable tablets and e-readers for entertainment, creativity, and work', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&auto=format&fit=crop'),
                ('Audio', 'Wireless earbuds, headphones, speakers, and microphones', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop'),
                ('Wearables', 'Smartwatches, fitness trackers, and connected accessories', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop'),
                ('Accessories', 'Chargers, cases, keyboards, mice, hubs, and other tech essentials', 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600&auto=format&fit=crop')
            ) AS gadget_categories(name, description, image_url)
            WHERE NOT EXISTS (
                SELECT 1 FROM category existing WHERE existing.name = gadget_categories.name
            );
        `);

        // Remove legacy food or general-merchandise data so the catalog stays gadget-only.
        await client.query(`
            DELETE FROM product
            WHERE category_id IS NULL
               OR category_id NOT IN (
                    SELECT category_id
                    FROM category
                    WHERE name IN ('Smartphones', 'Laptops', 'Tablets', 'Audio', 'Wearables', 'Accessories')
               );

            DELETE FROM category
            WHERE name NOT IN ('Smartphones', 'Laptops', 'Tablets', 'Audio', 'Wearables', 'Accessories');
        `);

        await client.query(`
            INSERT INTO product (name, price, stockquantity, description, category_id, supplier_id, image_url)
            SELECT catalog.name, catalog.price::numeric, catalog.stockquantity::integer, catalog.description,
                   category.category_id, supplier.supplier_id, catalog.image_url
            FROM (VALUES
                ('Nova X Pro Smartphone', 899.99, 24, '6.7-inch OLED smartphone with 256GB storage, 50MP camera, and fast charging', 'Smartphones', 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&auto=format&fit=crop'),
                ('Pixel Max 5G', 699.99, 30, 'Reliable 5G phone with an adaptive display, dual cameras, and all-day battery', 'Smartphones', 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600&auto=format&fit=crop'),
                ('Galaxy Ultra Note', 1199.99, 15, 'Premium 5G smartphone with a high-resolution camera and 512GB storage', 'Smartphones', 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&auto=format&fit=crop'),
                ('AeroBook 14 Laptop', 1099.99, 18, 'Lightweight 14-inch laptop with 16GB RAM, 512GB SSD, and a backlit keyboard', 'Laptops', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&auto=format&fit=crop'),
                ('Titan Gaming Laptop', 1799.99, 10, 'High-performance gaming laptop with a dedicated graphics card and 165Hz display', 'Laptops', 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop'),
                ('WorkMate 15 Laptop', 749.99, 22, 'Dependable 15-inch laptop for office work, study, and everyday browsing', 'Laptops', 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=600&auto=format&fit=crop'),
                ('Canvas Tab 11', 449.99, 20, '11-inch tablet with a bright display, stereo speakers, and 128GB storage', 'Tablets', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&auto=format&fit=crop'),
                ('Reader Lite E-Reader', 159.99, 35, 'Glare-free 6-inch e-reader with adjustable warm light and weeks of battery life', 'Tablets', 'https://images.unsplash.com/photo-1592496001020-d31bd830651f?w=600&auto=format&fit=crop'),
                ('Studio Wireless Headphones', 249.99, 26, 'Over-ear noise-cancelling headphones with 30-hour battery life', 'Audio', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop'),
                ('AirBeat Pro Earbuds', 129.99, 42, 'True wireless earbuds with active noise cancellation and a compact charging case', 'Audio', 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600&auto=format&fit=crop'),
                ('RoomFill Bluetooth Speaker', 89.99, 28, 'Portable waterproof speaker with rich sound and 12-hour playback', 'Audio', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&auto=format&fit=crop'),
                ('Pulse Smartwatch', 299.99, 18, 'Smartwatch with health tracking, GPS, notifications, and a two-day battery', 'Wearables', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop'),
                ('FitTrack Band', 79.99, 45, 'Slim fitness band with heart-rate, sleep, and activity tracking', 'Wearables', 'https://images.unsplash.com/photo-1557935728-e6d1eaabe558?w=600&auto=format&fit=crop'),
                ('65W GaN Fast Charger', 49.99, 60, 'Compact USB-C charger for phones, tablets, and compatible laptops', 'Accessories', 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop'),
                ('Ergo Mechanical Keyboard', 119.99, 25, 'Hot-swappable mechanical keyboard with RGB lighting and a compact layout', 'Accessories', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop'),
                ('Precision Wireless Mouse', 59.99, 40, 'Ergonomic wireless mouse with silent clicks and adjustable tracking', 'Accessories', 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=600&auto=format&fit=crop'),
                ('Multi-Port USB-C Hub', 69.99, 32, 'Seven-in-one hub with HDMI, USB, SD card, and pass-through charging', 'Accessories', 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600&auto=format&fit=crop')
            ) AS catalog(name, price, stockquantity, description, category_name, image_url)
            JOIN category ON category.name = catalog.category_name
            JOIN supplier ON supplier.name = 'Gadget Hub Distributors'
            WHERE NOT EXISTS (
                SELECT 1 FROM product existing WHERE existing.name = catalog.name
            );
        `);

        // Add a broad, deterministic catalog so recommendations have enough gadget data to compare.
        const generatedGadgetTemplates = [
            {category: "Smartphones", family: "Smartphone", brands: ["Nova", "Pixel", "Galaxy", "OnePlus", "Zenith"], basePrice: 399, image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop"},
            {category: "Laptops", family: "Laptop", brands: ["AeroBook", "Titan", "WorkMate", "ThinkPro", "ZenBook"], basePrice: 699, image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&auto=format&fit=crop"},
            {category: "Tablets", family: "Tablet", brands: ["Canvas", "Reader", "Galaxy Tab", "Slate", "ViewPad"], basePrice: 159, image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&auto=format&fit=crop"},
            {category: "Audio", family: "Audio", brands: ["Studio", "AirBeat", "RoomFill", "Sonic", "Wave"], basePrice: 49, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop"},
            {category: "Wearables", family: "Wearable", brands: ["Pulse", "FitTrack", "Active", "HealthSync", "Motion"], basePrice: 59, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop"},
            {category: "Accessories", family: "Accessory", brands: ["ChargePro", "Ergo", "Precision", "Connect", "Shield"], basePrice: 19, image: "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600&auto=format&fit=crop"},
        ];
        const generatedProductValues: Array<string | number> = [];
        const generatedProductPlaceholders: string[] = [];

        generatedGadgetTemplates.forEach((template, categoryIndex) => {
            Array.from({length: 40}, (_, productIndex) => {
                const brand = template.brands[productIndex % template.brands.length];
                const generation = Math.floor(productIndex / template.brands.length) + 1;
                const name = `${brand} ${template.family} ${generation}`;
                const price = Number((template.basePrice + (productIndex % 8) * (template.basePrice * 0.12) + categoryIndex * 7).toFixed(2));
                const stock = 12 + ((productIndex * 7 + categoryIndex) % 55);
                const description = `${template.category} gadget with reliable performance, modern design, and dependable everyday battery life`;
                const offset = generatedProductValues.length;

                generatedProductValues.push(name, price, stock, description, template.category, template.image);
                generatedProductPlaceholders.push(`($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6})`);
            });
        });

        await client.query(`
            INSERT INTO product (name, price, stockquantity, description, category_id, supplier_id, image_url)
            SELECT catalog.name, catalog.price::numeric, catalog.stockquantity::integer, catalog.description,
                   category.category_id, supplier.supplier_id, catalog.image_url
            FROM (VALUES ${generatedProductPlaceholders.join(",")})
                AS catalog(name, price, stockquantity, description, category_name, image_url)
            JOIN category ON category.name = catalog.category_name
            JOIN supplier ON supplier.name = 'Gadget Hub Distributors'
            WHERE NOT EXISTS (
                SELECT 1 FROM product existing WHERE existing.name = catalog.name
            );
        `, generatedProductValues);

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
        return { success: true, message: "Database seeded successfully with gadget categories and products." };
    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Seeding failed:", error);
        throw error;
    } finally {
        client.release();
    }
}
