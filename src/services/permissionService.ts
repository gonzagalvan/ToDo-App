/** Forma común de las respuestas de permisos de los módulos de Expo. */
export interface PermissionLike {
    status: string;
    granted: boolean;
    canAskAgain: boolean;
}

export type PermissionState = 'granted' | 'denied' | 'undetermined';

export interface PermissionOutcome {
    granted: boolean;
    /** Estado final: concedido, denegado o pendiente (nunca se llegó a decidir). */
    state: PermissionState;
    /** false => el sistema ya no muestra el diálogo; hay que ir a Ajustes. */
    canAskAgain: boolean;
}

function toState(permission: PermissionLike): PermissionState {
    if (permission.granted) return 'granted';
    return permission.status === 'undetermined' ? 'undetermined' : 'denied';
}

/**
 * Flujo único para todos los recursos:
 *  1. consulta el estado actual,
 *  2. si no está concedido y se puede preguntar (pendiente o denegado
 *     "recuperable"), muestra el diálogo del sistema,
 *  3. devuelve el estado final para que la UI decida qué mostrar.
 */
export async function ensurePermission(
    get: () => Promise<PermissionLike>,
    request: () => Promise<PermissionLike>,
): Promise<PermissionOutcome> {
    let permission = await get();

    if (!permission.granted && permission.canAskAgain) {
        permission = await request();
    }

    return {
        granted: permission.granted,
        state: toState(permission),
        canAskAgain: permission.canAskAgain,
    };
}
