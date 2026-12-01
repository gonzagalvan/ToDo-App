export interface TaskLocation {
    /** null cuando la dirección se ingresó a mano (sin GPS). */
    latitude: number | null;
    longitude: number | null;
    /** Dirección aproximada (geocodificación inversa) o ingresada a mano; null si no hay. */
    address: string | null;
}

export interface TaskContact {
    id: string;
    name: string;
    phone: string | null;
}

export interface Task {
    id: string;
    userId: string;
    title: string;
    completed: boolean;
    createdAt: string;
    dueDate: string | null;
    reminderAt: string | null;
    creationNotificationId: string | null;
    dueDateNotificationId: string | null;
    /** URI local de la foto adjunta (cámara o galería). */
    photoUri: string | null;
    /** Lugar donde se realizará la tarea. */
    location: TaskLocation | null;
    /** Responsable de la tarea (contacto de la agenda). */
    contact: TaskContact | null;
    /** ID del evento creado en el calendario del dispositivo. */
    calendarEventId: string | null;
}
