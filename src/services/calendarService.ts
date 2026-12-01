import { Platform } from 'react-native';
// SDK 57: la API "legacy" es la que funciona en Expo Go (la raíz es la API nueva, solo dev build).
import * as Calendar from 'expo-calendar/legacy';
import { ResourceResult } from '../types/resource';
import { ensurePermission } from './permissionService';

const APP_CALENDAR_TITLE = 'ToDoApp';
const EVENT_DURATION_MS = 60 * 60 * 1000; // 1 hora

export interface TaskEventInput {
    title: string;
    startDate: Date;
    notes?: string | null;
    location?: string | null;
}

/** Pide (si hace falta) el permiso de calendario. */
async function requestAccess(): Promise<ResourceResult<true>> {
    try {
        const permission = await ensurePermission(
            Calendar.getCalendarPermissionsAsync,
            Calendar.requestCalendarPermissionsAsync,
        );

        if (!permission.granted) {
            return { status: 'denied', canAskAgain: permission.canAskAgain };
        }

        return { status: 'ok', data: true };
    } catch {
        return { status: 'error', message: 'No se pudo acceder al calendario.' };
    }
}

async function createAppCalendar(): Promise<string> {
    let source: Calendar.Source;
    let sourceId: string | undefined;

    if (Platform.OS === 'ios') {
        const defaultCalendar = await Calendar.getDefaultCalendarAsync();
        source = defaultCalendar.source;
        sourceId = source.id;
    } else {
        source = { isLocalAccount: true, name: APP_CALENDAR_TITLE, type: 'local' };
    }

    return Calendar.createCalendarAsync({
        title: APP_CALENDAR_TITLE,
        color: '#333333',
        entityType: Calendar.EntityTypes.EVENT,
        sourceId,
        source,
        name: APP_CALENDAR_TITLE,
        ownerAccount: 'personal',
        accessLevel: Calendar.CalendarAccessLevel.OWNER,
    });
}

/** Busca un calendario donde se pueda escribir; si no hay ninguno, crea uno propio. */
async function getWritableCalendarId(): Promise<string> {
    const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
    const writable = calendars.filter(calendar => calendar.allowsModifications);
    const preferred = writable.find(calendar => calendar.isPrimary) ?? writable[0];

    return preferred ? preferred.id : createAppCalendar();
}

/** Crea un evento en el calendario del dispositivo y devuelve su ID. */
async function createTaskEvent(input: TaskEventInput): Promise<ResourceResult<string>> {
    const access = await requestAccess();
    if (access.status !== 'ok') return access;

    try {
        const calendarId = await getWritableCalendarId();
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

        const eventId = await Calendar.createEventAsync(calendarId, {
            title: input.title,
            notes: input.notes ?? undefined,
            location: input.location ?? undefined,
            startDate: input.startDate,
            endDate: new Date(input.startDate.getTime() + EVENT_DURATION_MS),
            timeZone,
            alarms: [{ relativeOffset: -15 }],
        });

        return { status: 'ok', data: eventId };
    } catch {
        return { status: 'error', message: 'No se pudo crear el evento en el calendario.' };
    }
}

/** Borra el evento (si el permiso o el evento ya no existen, se ignora). */
async function deleteEvent(eventId: string | null): Promise<void> {
    if (!eventId) return;

    try {
        await Calendar.deleteEventAsync(eventId);
    } catch {
        // Nada que borrar o sin permiso: no bloquea el resto.
    }
}

export const calendarService = { requestAccess, createTaskEvent, deleteEvent };
