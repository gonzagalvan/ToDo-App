import { Alert, AlertButton, Linking } from 'react-native';
import { ResourceResult } from '../types/resource';

/** Alternativa que se ofrece cuando el permiso es rechazado. */
export interface ResourceFallback {
    label: string;
    onPress: () => void;
}

/**
 * Mensaje claro cuando el usuario rechaza un permiso. Si se pasa un fallback,
 * se ofrece como botón (ej: cámara denegada -> elegir de la galería).
 */
export function showPermissionDenied(
    resource: string,
    canAskAgain: boolean,
    fallback?: ResourceFallback,
): void {
    if (canAskAgain && !fallback) {
        Alert.alert(
            'Permiso necesario',
            `Necesitamos permiso para acceder a ${resource}. Podés volver a intentarlo y aceptar el permiso.`,
        );
        return;
    }

    const buttons: AlertButton[] = [{ text: 'Cancelar', style: 'cancel' }];

    if (!canAskAgain) {
        buttons.push({ text: 'Abrir ajustes', onPress: () => Linking.openSettings() });
    }

    if (fallback) {
        buttons.push({ text: fallback.label, onPress: fallback.onPress });
    }

    if (canAskAgain) {
        Alert.alert(
            'Permiso necesario',
            `Necesitamos permiso para acceder a ${resource}. Podés volver a intentarlo o usar una alternativa.`,
            buttons,
        );
        return;
    }

    Alert.alert(
        'Permiso denegado',
        `El acceso a ${resource} está desactivado. Habilitalo desde los Ajustes del teléfono${fallback ? ' o usá la alternativa' : ' para usar esta función'}.`,
        buttons,
    );
}

/**
 * Traduce un ResourceResult a la UI: ejecuta onOk si salió bien, muestra el
 * mensaje de permiso (con su fallback) si fue rechazado y avisa si hubo un error.
 * Devuelve true únicamente si el recurso se obtuvo.
 */
export function handleResourceResult<T>(
    result: ResourceResult<T>,
    resource: string,
    onOk: (data: T) => void,
    fallback?: ResourceFallback,
): boolean {
    switch (result.status) {
        case 'ok':
            onOk(result.data);
            return true;
        case 'denied':
            showPermissionDenied(resource, result.canAskAgain, fallback);
            return false;
        case 'error':
            Alert.alert('No se pudo completar la acción', result.message);
            return false;
        case 'cancelled':
        default:
            return false;
    }
}
