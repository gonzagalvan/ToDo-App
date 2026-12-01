import { ensurePermission, PermissionLike } from '../services/permissionService';

const permission = (overrides: Partial<PermissionLike>): PermissionLike => ({
  status: 'undetermined',
  granted: false,
  canAskAgain: true,
  ...overrides,
});

describe('ensurePermission', () => {
  it('estado concedido: no vuelve a pedir el permiso', async () => {
    const get = jest.fn().mockResolvedValue(permission({ status: 'granted', granted: true }));
    const request = jest.fn();

    const result = await ensurePermission(get, request);

    expect(result).toEqual({ granted: true, state: 'granted', canAskAgain: true });
    expect(request).not.toHaveBeenCalled();
  });

  it('estado pendiente: pide el permiso y devuelve el resultado', async () => {
    const get = jest.fn().mockResolvedValue(permission({ status: 'undetermined' }));
    const request = jest
      .fn()
      .mockResolvedValue(permission({ status: 'granted', granted: true }));

    const result = await ensurePermission(get, request);

    expect(request).toHaveBeenCalledTimes(1);
    expect(result.granted).toBe(true);
  });

  it('estado denegado definitivo: no pide de nuevo y informa que hay que ir a Ajustes', async () => {
    const get = jest
      .fn()
      .mockResolvedValue(permission({ status: 'denied', canAskAgain: false }));
    const request = jest.fn();

    const result = await ensurePermission(get, request);

    expect(request).not.toHaveBeenCalled();
    expect(result).toEqual({ granted: false, state: 'denied', canAskAgain: false });
  });

  it('el usuario rechaza el diálogo: devuelve denegado', async () => {
    const get = jest.fn().mockResolvedValue(permission({ status: 'undetermined' }));
    const request = jest
      .fn()
      .mockResolvedValue(permission({ status: 'denied', canAskAgain: false }));

    const result = await ensurePermission(get, request);

    expect(result.granted).toBe(false);
    expect(result.state).toBe('denied');
  });
});
