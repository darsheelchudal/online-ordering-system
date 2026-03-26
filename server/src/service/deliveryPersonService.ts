import {
    getAllDeliveryPerson,
    getDeliveryPersonById,
    createDeliveryPerson,
    updateDeliveryPerson,
    deleteDeliveryPerson
} from "../repository/deliveryPersonRepository.js"
import type {
    DeliveryPerson,
    UpdateDeliveryPersonDTO,
    CreateDeliveryPersonDTO,
    DeliveryStatus
} from "../types/deliveryPerson.types.js";