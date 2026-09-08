import {pool} from "../config/dbConnection.js";

const SIMULATION_INTERVAL_MS = 1000;
const SIMULATION_SPEED_KMH = 28;

const startDeliveryLocationSimulation = () => {
    setInterval(async () => {
        try {
            const result = await pool.query(`
                SELECT deliveryperson_id, current_lat, current_lon
                FROM deliveryperson
                WHERE LOWER(status) = 'available'
            `);
            const stepDegrees = SIMULATION_SPEED_KMH / 3600 / 111;
            await Promise.all(result.rows.map(async (person) => {
                const latitude = Number(person.current_lat) || 27.7172;
                const longitude = Number(person.current_lon) || 85.3240;
                const angle = (Date.now() / 60000 + Number(person.deliveryperson_id)) % (Math.PI * 2);
                const nextLatitude = Math.max(-90, Math.min(90, latitude + Math.cos(angle) * stepDegrees));
                const nextLongitude = Math.max(-180, Math.min(180, longitude + Math.sin(angle) * stepDegrees));
                await pool.query(`
                    UPDATE deliveryperson
                    SET current_lat = $1, current_lon = $2, updated_at = CURRENT_TIMESTAMP
                    WHERE deliveryperson_id = $3
                `, [nextLatitude, nextLongitude, person.deliveryperson_id]);
            }));
        } catch (error) {
            console.error("Delivery location simulation update failed:", error);
        }
    }, SIMULATION_INTERVAL_MS);
};

export {startDeliveryLocationSimulation};
