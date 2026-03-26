import {
    getAllDeliveryPerson,
    getDeliveryPersonById,
    createDeliveryPerson,
    updateDeliveryPerson,
    updateLocation,
    deleteDeliveryPerson
} from "../repository/deliveryPersonRepository.js"
import type {
    DeliveryPerson,
    UpdateDeliveryPersonDTO,
    CreateDeliveryPersonDTO,
    DeliveryStatus
} from "../types/deliveryPerson.types.js";

const getAllDeliveryPersonService = async (): Promise<DeliveryPerson[]> => {
    const deliveryPerson = await getAllDeliveryPerson();
    return deliveryPerson;
}

const getDeliveryPersonByIdService = async (id: number): Promise<DeliveryPerson | null> => {
    const deliveryPerson = await getDeliveryPersonById(id);
    return deliveryPerson;
}

const createDeliveryPersonService = async (data: CreateDeliveryPersonDTO): Promise<DeliveryPerson> => {
    if (!data.name || !data.phone) {
        throw new Error("Name and Phone can't be empty. ");
    }

    const deliveryPeople = await getAllDeliveryPerson();
    const existingDeliveryPerson = deliveryPeople.find(deliveryPeople => deliveryPeople.phone === data.phone);
    if (existingDeliveryPerson) {
        throw new Error("DeliveryPerson with this phone already exists. ");
    }

    const deliveryPerson = await createDeliveryPerson(data);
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

    if (!lat || !lon) {
        throw new Error("Latitude and Longitude can't be empty. ");
    }
    const deliveryPerson = await updateLocation(id, lat, lon);
    return deliveryPerson;
}

const deleteDeliveryPersonService = async (id: number): Promise<DeliveryPerson | null> => {
    const deliveryPerson = await deleteDeliveryPerson(id);
    return deliveryPerson;
}

export {
    getAllDeliveryPersonService,
    getDeliveryPersonByIdService,
    createDeliveryPersonService,
    updateDeliveryPersonService,
    updateLocationService,
    deleteDeliveryPersonService
}