import { formatAddress, formatCoordinates, formatLocation, mapsUrl } from '../utils/location';

describe('utilidades de ubicación', () => {
  it('formatAddress arma una dirección legible', () => {
    expect(
      formatAddress({
        street: 'Av. Mitre',
        streetNumber: '123',
        city: 'Avellaneda',
        region: 'Buenos Aires',
      }),
    ).toBe('Av. Mitre 123, Avellaneda, Buenos Aires');
  });

  it('formatAddress devuelve null si no hay datos', () => {
    expect(formatAddress(null)).toBeNull();
    expect(formatAddress({})).toBeNull();
  });

  it('formatLocation usa la dirección y, si no hay, las coordenadas', () => {
    const base = { latitude: -34.60123, longitude: -58.38123 };

    expect(formatLocation({ ...base, address: 'Av. Mitre 123' })).toBe('Av. Mitre 123');
    expect(formatLocation({ ...base, address: null })).toBe(formatCoordinates(base));
    expect(formatCoordinates(base)).toBe('-34.60123, -58.38123');
  });

  it('mapsUrl apunta a las coordenadas', () => {
    expect(mapsUrl({ latitude: 1.5, longitude: -2.5 })).toContain('query=1.5,-2.5');
  });

  it('ubicación ingresada a mano (sin coordenadas): usa la dirección y busca en el mapa por texto', () => {
    const manual = { latitude: null, longitude: null, address: 'Av. Mitre 123, Avellaneda' };

    expect(formatCoordinates(manual)).toBeNull();
    expect(formatLocation(manual)).toBe('Av. Mitre 123, Avellaneda');
    expect(mapsUrl(manual)).toBe(
      'https://www.google.com/maps/search/?api=1&query=Av.%20Mitre%20123%2C%20Avellaneda',
    );
  });
});
