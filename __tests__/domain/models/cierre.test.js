import { Cierre } from '../../../src/domain/models/Cierre';

describe('Cierre — modelo de dominio', () => {

  const datosBase = {
    id:             '123',
    tipo:           'obra',
    descripcion:    'Cierre por obra en la calle 5',
    startLat:       7.893,
    startLng:       -72.504,
    endLat:         7.895,
    endLng:         -72.506,
    status:         'approved',
    createdByAdmin: true,
    createdAt:      { seconds: 1700000000 },
    uid:            'user123',
  };

  test('crea un cierre con datos correctos', () => {
    const cierre = new Cierre(datosBase);
    expect(cierre.id).toBe('123');
    expect(cierre.tipo).toBe('obra');
    expect(cierre.descripcion).toBe('Cierre por obra en la calle 5');
  });

  test('estaAprobado() retorna true si status es approved', () => {
    const cierre = new Cierre({ ...datosBase, status: 'approved' });
    expect(cierre.estaAprobado()).toBe(true);
  });

  test('estaPendiente() retorna true si status es pending', () => {
    const cierre = new Cierre({ ...datosBase, status: 'pending' });
    expect(cierre.estaPendiente()).toBe(true);
  });

  test('esOficial() retorna true si createdByAdmin es true', () => {
    const cierre = new Cierre({ ...datosBase, createdByAdmin: true });
    expect(cierre.esOficial()).toBe(true);
  });

  test('esOficial() retorna false si createdByAdmin es false', () => {
    const cierre = new Cierre({ ...datosBase, createdByAdmin: false });
    expect(cierre.esOficial()).toBe(false);
  });

  test('color retorna el color correcto por tipo', () => {
    expect(new Cierre({ ...datosBase, tipo: 'obra'       }).color).toBe('orange');
    expect(new Cierre({ ...datosBase, tipo: 'accidente'  }).color).toBe('red');
    expect(new Cierre({ ...datosBase, tipo: 'evento'     }).color).toBe('blue');
    expect(new Cierre({ ...datosBase, tipo: 'emergencia' }).color).toBe('purple');
  });

  test('icono retorna el icono correcto por tipo', () => {
    expect(new Cierre({ ...datosBase, tipo: 'obra'       }).icono).toBe('🚧');
    expect(new Cierre({ ...datosBase, tipo: 'accidente'  }).icono).toBe('❗');
    expect(new Cierre({ ...datosBase, tipo: 'evento'     }).icono).toBe('🎉');
    expect(new Cierre({ ...datosBase, tipo: 'emergencia' }).icono).toBe('⚠️');
  });

  test('coordenada calcula el punto central cuando hay startLat y endLat', () => {
    const cierre = new Cierre(datosBase);
    expect(cierre.coordenada.latitude).toBeCloseTo(7.894);
    expect(cierre.coordenada.longitude).toBeCloseTo(-72.505);
  });

  test('coordenada usa latitude/longitude cuando no hay ruta', () => {
    const cierre = new Cierre({
      ...datosBase,
      startLat: null, endLat: null,
      latitude: 7.900, longitude: -72.510,
    });
    expect(cierre.coordenada.latitude).toBe(7.900);
    expect(cierre.coordenada.longitude).toBe(-72.510);
  });

  test('fechaFormateada retorna texto cuando hay createdAt', () => {
    const cierre = new Cierre(datosBase);
    expect(cierre.fechaFormateada).not.toBe('No disponible');
  });

  test('fechaFormateada retorna No disponible cuando no hay fecha', () => {
    const cierre = new Cierre({ ...datosBase, createdAt: null });
    expect(cierre.fechaFormateada).toBe('No disponible');
  });

  test('compatibilidad con campo type en inglés (datos viejos)', () => {
    const cierre = new Cierre({ ...datosBase, tipo: undefined, type: 'accidente' });
    expect(cierre.tipo).toBe('accidente');
  });

  test('valores por defecto cuando faltan campos', () => {
    const cierre = new Cierre({ id: '1' });
    expect(cierre.status).toBe('pending');
    expect(cierre.createdByAdmin).toBe(false);
    expect(cierre.imageUrl).toBeNull();
  });
});