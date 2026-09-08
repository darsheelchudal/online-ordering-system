export const haversineDistanceKm = (latitudeOne: number, longitudeOne: number, latitudeTwo: number, longitudeTwo: number) => {
    const toRadians = (value: number) => value * Math.PI / 180;
    const latitudeDelta = toRadians(latitudeTwo - latitudeOne);
    const longitudeDelta = toRadians(longitudeTwo - longitudeOne);
    const a = Math.sin(latitudeDelta / 2) ** 2
        + Math.cos(toRadians(latitudeOne)) * Math.cos(toRadians(latitudeTwo)) * Math.sin(longitudeDelta / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
