import { buildManualContact, buildManualLocation } from '../utils/manualEntry';

describe('fallbacks de carga manual', () => {
  describe('buildManualLocation', () => {
    it('crea una ubicación sin coordenadas a partir de la dirección', () => {
      expect(buildManualLocation('  Av. Mitre 123  ')).toEqual({
        latitude: null,
        longitude: null,
        address: 'Av. Mitre 123',
      });
    });

    it('devuelve null si la dirección está vacía', () => {
      expect(buildManualLocation('')).toBeNull();
      expect(buildManualLocation('   ')).toBeNull();
    });
  });

  describe('buildManualContact', () => {
    it('crea el contacto con nombre y teléfono recortados', () => {
      const contact = buildManualContact('  Ana  ', ' 1155550000 ');

      expect(contact).toMatchObject({ name: 'Ana', phone: '1155550000' });
      expect(contact?.id).toMatch(/^manual-/);
    });

    it('el teléfono es opcional', () => {
      expect(buildManualContact('Ana', '  ')?.phone).toBeNull();
    });

    it('devuelve null si falta el nombre', () => {
      expect(buildManualContact('  ', '1155550000')).toBeNull();
    });
  });
});
