import { Alert } from 'react-native';
import { handleResourceResult } from '../utils/resourceFeedback';

describe('handleResourceResult', () => {
  let alertSpy: jest.SpyInstance;

  beforeEach(() => {
    alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    alertSpy.mockRestore();
  });

  it('resultado ok: entrega el dato y no muestra alertas', () => {
    const onOk = jest.fn();

    const ok = handleResourceResult({ status: 'ok', data: 'file:///foto.jpg' }, 'la cámara', onOk);

    expect(ok).toBe(true);
    expect(onOk).toHaveBeenCalledWith('file:///foto.jpg');
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it('permiso rechazado (se puede volver a pedir): muestra un mensaje claro', () => {
    const onOk = jest.fn();

    handleResourceResult({ status: 'denied', canAskAgain: true }, 'la cámara', onOk);

    expect(onOk).not.toHaveBeenCalled();
    expect(alertSpy).toHaveBeenCalledWith(
      'Permiso necesario',
      expect.stringContaining('la cámara'),
    );
  });

  it('permiso rechazado definitivamente: ofrece abrir los Ajustes', () => {
    handleResourceResult({ status: 'denied', canAskAgain: false }, 'la ubicación', jest.fn());

    const [title, , buttons] = alertSpy.mock.calls[0];
    expect(title).toBe('Permiso denegado');
    expect(buttons.map((b: { text: string }) => b.text)).toContain('Abrir ajustes');
  });

  it('cancelado por el usuario: no hace nada', () => {
    const onOk = jest.fn();

    const ok = handleResourceResult({ status: 'cancelled' }, 'los contactos', onOk);

    expect(ok).toBe(false);
    expect(onOk).not.toHaveBeenCalled();
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it('permiso rechazado con fallback: ofrece la alternativa y la ejecuta al elegirla', () => {
    const fallback = { label: 'Elegir de la galería', onPress: jest.fn() };

    handleResourceResult({ status: 'denied', canAskAgain: true }, 'la cámara', jest.fn(), fallback);

    const [title, , buttons] = alertSpy.mock.calls[0];
    expect(title).toBe('Permiso necesario');
    const option = buttons.find((b: { text: string }) => b.text === 'Elegir de la galería');
    expect(option).toBeDefined();

    option.onPress();
    expect(fallback.onPress).toHaveBeenCalledTimes(1);
  });

  it('permiso bloqueado con fallback: ofrece Ajustes y la alternativa', () => {
    const fallback = { label: 'Ingresar dirección', onPress: jest.fn() };

    handleResourceResult({ status: 'denied', canAskAgain: false }, 'la ubicación', jest.fn(), fallback);

    const [title, , buttons] = alertSpy.mock.calls[0];
    const labels = buttons.map((b: { text: string }) => b.text);
    expect(title).toBe('Permiso denegado');
    expect(labels).toEqual(['Cancelar', 'Abrir ajustes', 'Ingresar dirección']);
  });

  it('el fallback no se ofrece si el resultado es ok o cancelado', () => {
    const fallback = { label: 'Alternativa', onPress: jest.fn() };

    handleResourceResult({ status: 'ok', data: 1 }, 'x', jest.fn(), fallback);
    handleResourceResult({ status: 'cancelled' }, 'x', jest.fn(), fallback);

    expect(alertSpy).not.toHaveBeenCalled();
    expect(fallback.onPress).not.toHaveBeenCalled();
  });
});
