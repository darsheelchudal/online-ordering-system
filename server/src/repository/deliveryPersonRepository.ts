import {pool} from "../config/dbConnection.js"
import type {
    DeliveryPerson,
    CreateDeliveryPersonDTO,
    UpdateDeliveryPersonDTO,
    DeliveryStatus
} from "../types/deliveryPerson.types.js";


const getAllDeliveryPerson = async (): Promise<DeliveryPerson[]> => {
    const result = await pool.query(`SELECT deliveryperson_id, name, phone, email, vehicle_type,
                                            current_lat, current_lon, status, payment_due,
                                            total_earned, created_at, updated_at
                                     FROM deliveryPerson ORDER BY deliveryPerson_id`);
    return result.rows;
}

const getDeliveryPersonById = async (id: number): Promise<DeliveryPerson | null> => {
    const result = await pool.query(`SELECT deliveryperson_id, name, phone, email, vehicle_type,
                                            current_lat, current_lon, status, payment_due,
                                            total_earned, created_at, updated_at
                                     FROM deliveryPerson
                                     WHERE deliveryPerson_id = $1`, [id])
    return result.rows[0] || null;
}

    const getDeliveryPersonByEmail = async (email: string): Promise<(DeliveryPerson & {password?: string}) | null> => {
        const result = await pool.query(`SELECT deliveryperson_id, name, phone, email, password, vehicle_type,
                                                current_lat, current_lon, status, payment_due,
                                                total_earned, created_at, updated_at
                                         FROM deliveryPerson WHERE email = $1`, [email]);
        return result.rows[0] || null;
    }

const createDeliveryPerson = async (data: CreateDeliveryPersonDTO): Promise<DeliveryPerson> => {
    const result = await pool.query(`INSERT INTO deliveryPerson(name, phone, email, password, vehicle_type)
                                     VALUES ($1, $2, $3, $4, $5)
                                     RETURNING deliveryperson_id, name, phone, email, vehicle_type,
                                               current_lat, current_lon, status, payment_due,
                                               total_earned, created_at, updated_at`, [data.name, data.phone, data.email, data.password, data.vehicle_type ?? ""])
    return result.rows[0];
}

const updateDeliveryPerson = async (id: number, data: UpdateDeliveryPersonDTO): Promise<DeliveryPerson | null> => {
    const result = await pool.query(`UPDATE deliveryPerson
                                     SET name=$1,
                                         phone=$2,
                                         email=$3,
                                         vehicle_type=$4,
                                         status=$5,
                                         updated_at= CURRENT_TIMESTAMP
                                     WHERE deliveryPerson_id = $6 RETURNING deliveryperson_id, name, phone, email, vehicle_type,
                                                                            current_lat, current_lon, status, payment_due,
                                                                            total_earned, created_at, updated_at`,
        [data.name, data.phone, data.email, data.vehicle_type, data.status, id]);
    return result.rows[0] || null;

}

const updateLocation = async (id: number, lat: number, lon: number): Promise<DeliveryPerson | null> => {
    const result = await pool.query(`UPDATE deliveryPerson
                                     SET current_lat=$1,
                                         current_lon=$2,
                                         updated_at= CURRENT_TIMESTAMP
                                     WHERE deliveryPerson_id = $3 RETURNING deliveryperson_id, name, phone, email, vehicle_type,
                                                                            current_lat, current_lon, status, payment_due,
                                                                            total_earned, created_at, updated_at`, [lat, lon, id])
    return result.rows[0] || null;

}

const deleteDeliveryPerson = async (id: number): Promise<DeliveryPerson | null> => {
    const result = await pool.query(`DELETE
                                     FROM deliveryPerson
                                     WHERE deliveryPerson_id = $1
                                     RETURNING deliveryperson_id, name, phone, email, vehicle_type,
                                               current_lat, current_lon, status, payment_due,
                                               total_earned, created_at, updated_at`, [id])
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