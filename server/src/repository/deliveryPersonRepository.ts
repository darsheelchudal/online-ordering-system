import {pool} from "../config/dbConnection.js"
import type {
    DeliveryPerson,
    CreateDeliveryPersonDTO,
    UpdateDeliveryPersonDTO,
    DeliveryStatus
} from "../types/deliveryPerson.types.js";


const getAllDeliveryPerson = async (): Promise<DeliveryPerson[]> => {
    const result = await pool.query("SELECT * FROM deliveryPerson ORDER BY delivery_id");
    return result.rows;
}

const getDeliveryPersonById = async (id: number): Promise<DeliveryPerson | null> => {
    const result = await pool.query(`SELECT *
                                     FROM deliveryPerson
                                     WHERE deliveryPerson_id = $1`, [id])
    return result.rows[0];
}

const createDeliveryPerson = async (data: CreateDeliveryPersonDTO): Promise<DeliveryPerson | null> => {
    const result = await pool.query(`INSERT INTO deliveryPerson(name, phone)
                                     VALUES ($1, $2) RETURNING *`, [data.name, data.phone])
    return result.rows[0];
}


const updateDeliveryPerson = async (id: number, data: UpdateDeliveryPersonDTO): Promise<DeliveryPerson | null> => {
    const result = await pool.query(`UPDATE deliveryPerson
                                     SET name=$1,
                                         phone=$2,
                                         status=$3,
                                         updated_at= CURRENT TIMESTAMP
                                     WHERE deliveryPerson_id = $4 RETURNING *`, [data.name, data.phone, data.status, id]);
    return result.rows[0];

}

const deleteDeliveryPerson = async (id: number): Promise<DeliveryPerson | null> => {
    const result = await pool.query(`DELETE
                                     FROM deliveryPerson
                                     WHERE deliveryPerson_id = $1 RETURNING *`)
    return result.rows[0];
}

export {getAllDeliveryPerson, getDeliveryPersonById, createDeliveryPerson, updateDeliveryPerson, deleteDeliveryPerson}