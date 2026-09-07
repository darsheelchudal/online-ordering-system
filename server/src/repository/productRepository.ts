import {pool} from "../config/dbConnection.js";
import type {
    CreateProductDTO, Product,
    UpdateProductDTO,
} from "../types/product.types.js";

const getAllProduct = async (): Promise<Product[]> => {
    const result = await pool.query(`SELECT p.*,
                                            c.name AS category_name,
                                            s.name AS supplier_name
                                     FROM product p
                                              LEFT JOIN category c
                                                        ON p.category_id = c.category_id
                                              LEFT JOIN supplier s
                                                        ON p.supplier_id = s.supplier_id
                                     ORDER BY p.product_id ASC;
    `);
    return result.rows;
};

const getProductById = async (id: number): Promise<Product | null> => {
    const result = await pool.query(`SELECT *
                                     FROM product
                                     WHERE product_id = $1`, [
        id,
    ]);
    return result.rows[0];
};

const createProduct = async (data: CreateProductDTO): Promise<Product> => {
    const {name, price, stockQuantity, description, category_id, supplier_id, image_url} =
        data;
    const result = await pool.query(
        `INSERT INTO product(name, price, stockQuantity, description, category_id, supplier_id, image_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [name, price, stockQuantity, description, category_id, supplier_id, image_url],
    );
    return result.rows[0];
};

// const updateProduct = async (id: number, data: UpdateProductDTO): Promise<Product | null> => {
//     const {
//         name,
//         price,
//         stockQuantity,
//         description,
//         category_id,
//         supplier_id,
//         is_active,
//     } = data;
//     const result = await pool.query(
//         `UPDATE product
//          SET name=$1,
//              price=$2,
//              stockQuantity=$3,
//              description=$4,
//              category_id=$5,
//              supplier_id=$6,
//              is_active=$7,
//              updated_at=CURRENT_TIMESTAMP
//          WHERE product_id = $8 RETURNING *`,
//         [
//             name,
//             price,
//             stockQuantity,
//             description,
//             category_id,
//             supplier_id,
//             is_active,
//             id,
//         ],
//     );
//     return result.rows[0];
// };


const updateProduct = async (id: number, data: UpdateProductDTO): Promise<Product | null> => {
    const fields = Object.keys(data);

    const setClause = fields.map((field, i) => {
        return `${field} = $${i + 1}`
    }).join(',');

    const values = Object.values(data);

    const result = await pool.query(`UPDATE product
                                     SET ${setClause},
                                         updated_at = CURRENT_TIMESTAMP
                                     WHERE product_id = $${fields.length + 1} RETURNING *`, [...values, id]);

    return result.rows[0] || null;
};

const deleteProduct = async (id: number): Promise<Product | null> => {
    const result = await pool.query(
        `DELETE
         FROM product
         WHERE product_id = $1 RETURNING *`,
        [id]
    );
    return result.rows[0];
};

export {
    createProduct,
    deleteProduct,
    getAllProduct,
    getProductById,
    updateProduct,
};
