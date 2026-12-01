import * as Location from 'expo-location';
import { ResourceResult } from '../types/resource';
import { TaskLocation } from '../types/task';
import { formatAddress } from '../utils/location';
import { ensurePermission } from './permissionService';

/** Obtiene la ubicación actual (GPS) y, si puede, una dirección aproximada. */
async function getCurrentLocation(): Promise<ResourceResult<TaskLocation>> {
    try {
        const permission = await ensurePermission(
            Location.getForegroundPermissionsAsync,
            Location.requestForegroundPermissionsAsync,
        );

        if (!permission.granted) {
            return { status: 'denied', canAskAgain: permission.canAskAgain };
        }

        const position = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
        });

        const { latitude, longitude } = position.coords;

        let address: string | null = null;
        try {
            const [first] = await Location.reverseGeocodeAsync({ latitude, longitude });
            address = formatAddress(first);
        } catch {
            // Sin dirección: igual mostramos las coordenadas.
        }

        return { status: 'ok', data: { latitude, longitude, address } };
    } catch {
        return {
            status: 'error',
            message: 'No se pudo obtener la ubicación. Revisá que el GPS esté activado.',
        };
    }
}

export const locationService = { getCurrentLocation };
