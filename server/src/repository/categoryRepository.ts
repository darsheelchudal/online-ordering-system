import {pool} from "../config/dbConnection.js";
import {
    type Category,
    type CreateCategoryDTO,
    type UpdateCategoryDTO,
} from "../types/category.types.js";

const getAllCategories = async (): Promise<Category[]> => {
    const result = await pool.query(
        "SELECT * FROM category ORDER BY category_id",
    );
    return result.rows;
};

// Get category by ID
const getCategoryById = async (id: number): Promise<Category | null> => {
    const result = await pool.query(
        "SELECT * FROM category WHERE category_id = $1",
        [id],
    );
    return result.rows[0];
};

// Create a new category
const createCategory = async (data: CreateCategoryDTO): Promise<Category> => {
    const {name, description, image_url} = data;
    const result = await pool.query(
        "INSERT INTO category (name, description, image_url) VALUES ($1, $2, $3) RETURNING *",
        [name, description, image_url],
    );
    return result.rows[0];
};

// // Update the Category
// const updateCategory = async (
//     id: number,
//     data: UpdateCategoryDTO,
// ): Promise<Category | null> => {
//     const {name, description} = data;
//     const result = await pool.query(
//         "UPDATE category SET name=$1, description=$2, updated_at = NOW() WHERE category_id=$3 RETURNING *",
//         [name, description, id],
//     );
//     return result.rows[0];
// };

const updateCategory = async (id: number, data: UpdateCategoryDTO): Promise<Category | null> => {
    const fields = Object.keys(data);

    const setClause = fields.map((field, i) => {
        return `${field}=$${i + 1}`;
    }).join(', ');


    const values = Object.values(data);

    const result = await pool.query(`UPDATE category
                                     SET ${setClause},
                                         updated_at = CURRENT_TIMESTAMP
                                     WHERE category_id = $${fields.length + 1} RETURNING *`,
        [...values, id]);
    return result.rows[0];
}

// Delete the Category
const deleteCategory = async (id: number): Promise<Category | null> => {
    const result = await pool.query(
        "DELETE FROM category WHERE category_id=$1 RETURNING *",
        [id],
    );
    return result.rows[0];
};

export {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
};
