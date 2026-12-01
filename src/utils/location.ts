import { TaskLocation } from '../types/task';

interface GeocodedAddress {
    street?: string | null;
    streetNumber?: string | null;
    name?: string | null;
    district?: string | null;
    city?: string | null;
    subregion?: string | null;
    region?: string | null;
}

type Coordinates = Pick<TaskLocation, 'latitude' | 'longitude'>;

/** Arma una dirección legible ("Av. Mitre 123, Avellaneda, Buenos Aires"). */
export function formatAddress(address?: GeocodedAddress | null): string | null {
    if (!address) return null;

    const street = address.street
        ? [address.street, address.streetNumber].filter(Boolean).join(' ')
        : address.name ?? null;

    const parts = [street, address.city ?? address.district ?? address.subregion, address.region]
        .filter((part): part is string => Boolean(part));

    return parts.length > 0 ? parts.join(', ') : null;
}

/** "lat, lng" o null si la ubicación se ingresó a mano (sin coordenadas). */
export function formatCoordinates(location: Coordinates): string | null {
    if (location.latitude === null || location.longitude === null) return null;

    return `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`;
}

/** Texto para mostrar una ubicación: dirección si existe, si no las coordenadas. */
export function formatLocation(location: TaskLocation): string {
    return location.address ?? formatCoordinates(location) ?? 'Ubicación sin datos';
}

/**
 * URL para abrir el lugar en la app de mapas: con coordenadas si hay GPS y,
 * si la dirección se ingresó a mano, buscando esa dirección.
 */
export function mapsUrl(location: Coordinates & { address?: string | null }): string {
    const query =
        location.latitude !== null && location.longitude !== null
            ? `${location.latitude},${location.longitude}`
            : encodeURIComponent(location.address ?? '');

    return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
