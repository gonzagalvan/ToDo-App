import * as ImagePicker from 'expo-image-picker';
import { ResourceResult } from '../types/resource';
import { ensurePermission } from './permissionService';

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.7,
};

function toResult(result: ImagePicker.ImagePickerResult): ResourceResult<string> {
    const uri = result.assets?.[0]?.uri;

    if (result.canceled || !uri) {
        return { status: 'cancelled' };
    }

    return { status: 'ok', data: uri };
}

/** Toma una foto con la cámara. Devuelve la URI de la imagen. */
async function takePhoto(): Promise<ResourceResult<string>> {
    try {
        const permission = await ensurePermission(
            ImagePicker.getCameraPermissionsAsync,
            ImagePicker.requestCameraPermissionsAsync,
        );

        if (!permission.granted) {
            return { status: 'denied', canAskAgain: permission.canAskAgain };
        }

        return toResult(await ImagePicker.launchCameraAsync(PICKER_OPTIONS));
    } catch (err) {
        return {
            status: 'error',
            message: err instanceof Error ? err.message : 'No se pudo abrir la cámara.',
        };
    }
}

/** Elige una imagen de la galería. Devuelve la URI de la imagen. */
async function pickFromGallery(): Promise<ResourceResult<string>> {
    try {
        const permission = await ensurePermission(
            ImagePicker.getMediaLibraryPermissionsAsync,
            ImagePicker.requestMediaLibraryPermissionsAsync,
        );

        if (!permission.granted) {
            return { status: 'denied', canAskAgain: permission.canAskAgain };
        }

        return toResult(await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS));
    } catch (err) {
        return {
            status: 'error',
            message: err instanceof Error ? err.message : 'No se pudo abrir la galería.',
        };
    }
}

export const mediaService = { takePhoto, pickFromGallery };
