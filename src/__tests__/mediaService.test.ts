import * as ImagePicker from 'expo-image-picker';
import { mediaService } from '../services/mediaService';

jest.mock('expo-image-picker', () => ({
  getCameraPermissionsAsync: jest.fn(),
  requestCameraPermissionsAsync: jest.fn(),
  getMediaLibraryPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

const picker = ImagePicker as jest.Mocked<typeof ImagePicker>;

const granted = { status: 'granted', granted: true, canAskAgain: true, expires: 'never' };
const deniedForever = { status: 'denied', granted: false, canAskAgain: false, expires: 'never' };

describe('mediaService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('takePhoto devuelve la URI de la foto cuando hay permiso', async () => {
    picker.getCameraPermissionsAsync.mockResolvedValue(granted as never);
    picker.launchCameraAsync.mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///foto.jpg' }],
    } as never);

    const result = await mediaService.takePhoto();

    expect(result).toEqual({ status: 'ok', data: 'file:///foto.jpg' });
  });

  it('takePhoto no abre la cámara si el permiso está denegado', async () => {
    picker.getCameraPermissionsAsync.mockResolvedValue(deniedForever as never);

    const result = await mediaService.takePhoto();

    expect(result).toEqual({ status: 'denied', canAskAgain: false });
    expect(picker.launchCameraAsync).not.toHaveBeenCalled();
  });

  it('pickFromGallery informa "cancelled" si el usuario no elige nada', async () => {
    picker.getMediaLibraryPermissionsAsync.mockResolvedValue(granted as never);
    picker.launchImageLibraryAsync.mockResolvedValue({ canceled: true, assets: null } as never);

    const result = await mediaService.pickFromGallery();

    expect(result).toEqual({ status: 'cancelled' });
  });
});
