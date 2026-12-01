import * as Contacts from 'expo-contacts/legacy';
import { ResourceResult } from '../types/resource';
import { TaskContact } from '../types/task';
import { ensurePermission } from './permissionService';

/** Abre la agenda del dispositivo para elegir un contacto. */
async function pickContact(): Promise<ResourceResult<TaskContact>> {
    try {
        const permission = await ensurePermission(
            Contacts.getPermissionsAsync,
            Contacts.requestPermissionsAsync,
        );

        if (!permission.granted) {
            return { status: 'denied', canAskAgain: permission.canAskAgain };
        }

        const contact = await Contacts.presentContactPickerAsync();

        if (!contact || !contact.id) {
            return { status: 'cancelled' };
        }

        return {
            status: 'ok',
            data: {
                id: contact.id,
                name: contact.name || 'Contacto sin nombre',
                phone: contact.phoneNumbers?.[0]?.number ?? null,
            },
        };
    } catch {
        return { status: 'error', message: 'No se pudo abrir la agenda de contactos.' };
    }
}

export const contactService = { pickContact };
