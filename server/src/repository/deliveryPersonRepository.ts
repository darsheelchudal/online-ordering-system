import {pool} from "../config/dbConnection.js"
import type {
    DeliveryPerson,
    CreateDeliveryPersonDTO,
    UpdateDeliveryPersonDTO,
    DeliveryStatus
} from "../types/deliveryPerson.types.js";


const getAllDeliveryPerson = async (): Promise<DeliveryPerson[]> => {
    const result = await pool.query("SELECT * FROM deliveryPerson ORDER BY deliveryPerson_id");
    return result.rows;
}

const getDeliveryPersonById = async (id: number): Promise<DeliveryPerson | null> => {
    const result = await pool.query(`SELECT *
                                     FROM deliveryPerson
                                     WHERE deliveryPerson_id = $1`, [id])
    return result.rows[0] || null;
}

    const getDeliveryPersonByEmail = async (email: string): Promise<DeliveryPerson | null> => {
        const result = await pool.query(`SELECT * FROM deliveryPerson WHERE email = $1`, [email]);
        return result.rows[0] || null;
    }

const createDeliveryPerson = async (data: CreateDeliveryPersonDTO): Promise<DeliveryPerson> => {
    const result = await pool.query(`INSERT INTO deliveryPerson(name, phone, email, password)
                                     VALUES ($1, $2, $3, $4) RETURNING *`, [data.name, data.phone, data.email, data.password])
    return result.rows[0];
}

const updateDeliveryPerson = async (id: number, data: UpdateDeliveryPersonDTO): Promise<DeliveryPerson | null> => {
    const result = await pool.query(`UPDATE deliveryPerson
                                     SET name=$1,
                                         phone=$2,
                                         status=$3,
                                         updated_at= CURRENT_TIMESTAMP
                                     WHERE deliveryPerson_id = $4 RETURNING *`, [data.name, data.phone, data.status, id]);
    return result.rows[0] || null;

}

const updateLocation = async (id: number, lat: number, lon: number): Promise<DeliveryPerson | null> => {
    const result = await pool.query(`UPDATE deliveryPerson
                                     SET current_lat=$1,
                                         current_lon=$2,
                                         updated_at= CURRENT_TIMESTAMP
                                     WHERE deliveryPerson_id = $3 RETURNING *`, [lat, lon, id])
    return result.rows[0] || null;

}

const deleteDeliveryPerson = async (id: number): Promise<DeliveryPerson | null> => {
    const result = await pool.query(`DELETE
                                     FROM deliveryPerson
                                     WHERE deliveryPerson_id = $1 RETURNING *`, [id])
    return result.rows[0] || null;
}

export {
    getAllDeliveryPerson,
    getDeliveryPersonById,
        createDeliveryPerson,
        getDeliveryPersonByEmail,
    updateDeliveryPerson,
    updateLocation,
    deleteDeliveryPerson
}