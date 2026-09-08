import {
    getAllDeliveryPerson,
    getDeliveryPersonById,
    createDeliveryPerson,
    updateDeliveryPerson,
    updateLocation,
    deleteDeliveryPerson,
    getDeliveryPersonByEmail
 } from "../repository/deliveryPersonRepository.js";
 import bcrypt from "bcryptjs";
 import jwt from "jsonwebtoken";
import type {
    DeliveryPerson,
    UpdateDeliveryPersonDTO,
    CreateDeliveryPersonDTO,
    DeliveryStatus
} from "../types/deliveryPerson.types.js";
import {isValidCoordinate} from "../utils/geo.js";

const getAllDeliveryPersonService = async (): Promise<DeliveryPerson[]> => {
    const deliveryPerson = await getAllDeliveryPerson();
    return deliveryPerson;
}

const getDeliveryPersonByIdService = async (id: number): Promise<DeliveryPerson | null> => {
    const deliveryPerson = await getDeliveryPersonById(id);
    return deliveryPerson;
}

const createDeliveryPersonService = async (data: CreateDeliveryPersonDTO): Promise<DeliveryPerson> => {
    if (!data.name || !data.phone || !data.email || !data.password) {
        throw new Error("Name, phone, email, and password are required. ");
    }

    const deliveryPeople = await getAllDeliveryPerson();
    const existingDeliveryPerson = deliveryPeople.find(deliveryPeople => deliveryPeople.phone === data.phone);
    if (existingDeliveryPerson) {
        throw new Error("DeliveryPerson with this phone already exists. ");
    }

    const deliveryPerson = await createDeliveryPerson({
        ...data,
        email: data.email.trim().toLowerCase(),
        password: await bcrypt.hash(data.password, 10)
    });
    return deliveryPerson;
}

const updateDeliveryPersonService = async (id: number, data: UpdateDeliveryPersonDTO): Promise<DeliveryPerson | null> => {
    const foundDeliveryPerson = await getDeliveryPersonById(id);
    if (!foundDeliveryPerson) {
        throw new Error("Delivery Person with this ID not found. ");
    }
    const deliveryPerson = await updateDeliveryPerson(id, data);
    return deliveryPerson;
}

const updateLocationService = async (id: number, lat: number, lon: number): Promise<DeliveryPerson | null> => {
    const foundDeliveryPerson = await getDeliveryPersonById(id);
    if (!foundDeliveryPerson) {
        throw new Error("Delivery Person with this ID doesn't exist. ");
    }

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        throw new Error("Latitude and Longitude can't be empty. ");
    }
    if (!isValidCoordinate(lat, lon)) {
        throw new Error("Latitude must be between -90 and 90 and longitude between -180 and 180.");
    }
    const deliveryPerson = await updateLocation(id, lat, lon);
    return deliveryPerson;
}

const deleteDeliveryPersonService = async (id: number): Promise<DeliveryPerson | null> => {
    const deliveryPerson = await deleteDeliveryPerson(id);
    return deliveryPerson;
}

const loginDeliveryPersonService = async (data: {email: string; password: string}) => {
    if (!data.email || !data.password) {
        throw new Error("Email and password can't be empty.");
    }

    const deliveryPerson = await getDeliveryPersonByEmail(data.email.trim().toLowerCase());
    if (!deliveryPerson?.password || !(await bcrypt.compare(data.password, deliveryPerson.password))) {
        throw new Error("Invalid email or password.");
    }
    if (deliveryPerson.status?.toLowerCase() === "inactive") {
        throw new Error("This delivery person account is inactive.");
    }

    const token = jwt.sign(
        {deliveryperson_id: deliveryPerson.deliveryperson_id, email: deliveryPerson.email, role: "DELIVERY_PERSON"},
        process.env.JWT_SECRET as string,
        {expiresIn: "1d"}
    );

    return {token, deliveryPerson: {
        deliveryperson_id: deliveryPerson.deliveryperson_id,
        name: deliveryPerson.name,
        email: deliveryPerson.email,
        phone: deliveryPerson.phone,
        status: deliveryPerson.status
    }};
}

export {
    getAllDeliveryPersonService,
    getDeliveryPersonByIdService,
    createDeliveryPersonService,
    updateDeliveryPersonService,
    updateLocationService,
    deleteDeliveryPersonService,
    loginDeliveryPersonService
}