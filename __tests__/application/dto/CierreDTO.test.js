import {
  crearCierreOficialDTO,
  reportarCierreDTO,
  actualizarCierreDTO,
} from '../../../src/application/dto/CierreDTO';

describe('CierreDTO — objetos de transferencia', () => {

  describe('crearCierreOficialDTO', () => {
    test('construye el DTO correctamente', () => {
      const dto = crearCierreOficialDTO({
        tipo:        'obra',
        descripcion: 'Cierre en calle 5',
        startPoint:  { latitude: 7.89, longitude: -72.50 },
        endPoint:    { latitude: 7.90, longitude: -72.51 },
      });
      expect(dto.tipo).toBe('obra');
      expect(dto.descripcion).toBe('Cierre en calle 5');
      expect(dto.startPoint.latitude).toBe(7.89);
      expect(dto.endPoint.longitude).toBe(-72.51);
    });
  });

  describe('reportarCierreDTO', () => {
    test('construye el DTO correctamente', () => {
      const dto = reportarCierreDTO({
        descripcion: 'Accidente',
        latitude:    7.89,
        longitude:   -72.50,
        imageUri:    'file://foto.jpg',
        uid:         'user123',
      });
      expect(dto.descripcion).toBe('Accidente');
      expect(dto.latitude).toBe(7.89);
      expect(dto.imageUri).toBe('file://foto.jpg');
      expect(dto.uid).toBe('user123');
    });
  });

  describe('actualizarCierreDTO', () => {
    test('solo incluye campos definidos', () => {
      const dto = actualizarCierreDTO({
        descripcion: 'Nueva descripción',
        tipo:        'accidente',
      });
      expect(dto.descripcion).toBe('Nueva descripción');
      expect(dto.tipo).toBe('accidente');
      expect(dto.latitude).toBeUndefined();
    });

    test('parsea latitude y longitude a float', () => {
      const dto = actualizarCierreDTO({
        latitude:  '7.89',
        longitude: '-72.50',
      });
      expect(dto.latitude).toBe(7.89);
      expect(dto.longitude).toBe(-72.50);
    });
  });
});