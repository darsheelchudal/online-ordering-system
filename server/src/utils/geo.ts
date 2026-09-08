export const isValidCoordinate = (latitude: number, longitude: number): boolean =>
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

export const haversineDistanceKm = (
    latitudeOne: number,
    longitudeOne: number,
    latitudeTwo: number,
    longitudeTwo: number
): number => {
    const toRadians = (value: number) => value * Math.PI / 180;
    const earthRadiusKm = 6371;
    const latitudeDelta = toRadians(latitudeTwo - latitudeOne);
    const longitudeDelta = toRadians(longitudeTwo - longitudeOne);
    const a = Math.sin(latitudeDelta / 2) ** 2
        + Math.cos(toRadians(latitudeOne))
        * Math.cos(toRadians(latitudeTwo))
        * Math.sin(longitudeDelta / 2) ** 2;

    return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
