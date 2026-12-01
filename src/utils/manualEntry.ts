import { TaskContact, TaskLocation } from '../types/task';

/**
 * Fallbacks para cuando el usuario deniega un permiso:
 * ubicación denegada -> dirección manual; contactos denegados -> carga manual.
 */

export function buildManualLocation(address: string): TaskLocation | null {
    const trimmed = address.trim();

    if (!trimmed) return null;

    return { latitude: null, longitude: null, address: trimmed };
}

export function buildManualContact(name: string, phone: string): TaskContact | null {
    const trimmedName = name.trim();

    if (!trimmedName) return null;

    return {
        id: `manual-${Date.now()}`,
        name: trimmedName,
        phone: phone.trim() || null,
    };
}
