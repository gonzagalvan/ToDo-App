/**
 * Resultado uniforme de las acciones que usan recursos del dispositivo
 * (cámara, galería, ubicación, contactos y calendario).
 * Los servicios nunca lanzan por un permiso rechazado: lo informan acá.
 */
export type ResourceResult<T> =
    | { status: 'ok'; data: T }
    | { status: 'denied'; canAskAgain: boolean }
    | { status: 'cancelled' }
    | { status: 'error'; message: string };
