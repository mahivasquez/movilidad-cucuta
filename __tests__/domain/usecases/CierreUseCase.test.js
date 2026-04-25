import { CierreUseCase } from '../../../src/domain/usecases/CierreUseCase';
import { Cierre }        from '../../../src/domain/models/Cierre';
import {
  DescripcionRequeridaException,
  PuntosDeRutaRequeridosException,
  FotoRequeridaException,
} from '../../../src/domain/exceptions/DomainException';

// ── Mocks de repositorios ─────────────────────────────────
const mockCierreRepo = {
  escucharAprobados:  jest.fn(),
  obtenerPendientes:  jest.fn(),
  obtenerPorId:       jest.fn(),
  guardar:            jest.fn(),
  actualizar:         jest.fn(),
  cambiarEstado:      jest.fn(),
  eliminar:           jest.fn(),
};

const mockStorageRepo = {
  subirImagen: jest.fn(),
};

// ── Setup ─────────────────────────────────────────────────
let useCase;
beforeEach(() => {
  jest.clearAllMocks();
  useCase = new CierreUseCase(mockCierreRepo, mockStorageRepo);
});

describe('CierreUseCase — casos de uso', () => {

  // ── obtenerCierresPendientes ───────────────────────────
  describe('obtenerCierresPendientes', () => {
    test('retorna lista de objetos Cierre', async () => {
      mockCierreRepo.obtenerPendientes.mockResolvedValue([
        { id: '1', tipo: 'obra', status: 'pending' },
        { id: '2', tipo: 'accidente', status: 'pending' },
      ]);
      const result = await useCase.obtenerCierresPendientes();
      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(Cierre);
      expect(result[1]).toBeInstanceOf(Cierre);
    });
  });

  // ── obtenerCierrePorId ────────────────────────────────
  describe('obtenerCierrePorId', () => {
    test('retorna un Cierre cuando existe', async () => {
      mockCierreRepo.obtenerPorId.mockResolvedValue({
        id: '1', tipo: 'obra', status: 'approved'
      });
      const cierre = await useCase.obtenerCierrePorId('1');
      expect(cierre).toBeInstanceOf(Cierre);
      expect(cierre.id).toBe('1');
    });

    test('lanza CierreNoEncontradoException cuando no existe', async () => {
      mockCierreRepo.obtenerPorId.mockResolvedValue(null);
      await expect(useCase.obtenerCierrePorId('999'))
        .rejects.toThrow('999');
    });
  });

  // ── crearCierreOficial ────────────────────────────────
  describe('crearCierreOficial', () => {
    const datosValidos = {
      tipo:        'obra',
      descripcion: 'Cierre en calle 5',
      startPoint:  { latitude: 7.89, longitude: -72.50 },
      endPoint:    { latitude: 7.90, longitude: -72.51 },
    };

    test('crea cierre oficial correctamente', async () => {
      mockCierreRepo.guardar.mockResolvedValue({
        id: 'nuevo1', ...datosValidos, status: 'approved'
      });
      const cierre = await useCase.crearCierreOficial(datosValidos);
      expect(mockCierreRepo.guardar).toHaveBeenCalledTimes(1);
      expect(cierre).toBeInstanceOf(Cierre);
    });

    test('lanza DescripcionRequeridaException si descripcion esta vacia', async () => {
      await expect(useCase.crearCierreOficial({ ...datosValidos, descripcion: '' }))
        .rejects.toThrow(DescripcionRequeridaException);
    });

    test('lanza DescripcionRequeridaException si descripcion es solo espacios', async () => {
      await expect(useCase.crearCierreOficial({ ...datosValidos, descripcion: '   ' }))
        .rejects.toThrow(DescripcionRequeridaException);
    });

    test('lanza PuntosDeRutaRequeridosException si falta startPoint', async () => {
      await expect(useCase.crearCierreOficial({ ...datosValidos, startPoint: null }))
        .rejects.toThrow(PuntosDeRutaRequeridosException);
    });

    test('lanza PuntosDeRutaRequeridosException si falta endPoint', async () => {
      await expect(useCase.crearCierreOficial({ ...datosValidos, endPoint: null }))
        .rejects.toThrow(PuntosDeRutaRequeridosException);
    });
  });

  // ── reportarCierre ────────────────────────────────────
  describe('reportarCierre', () => {
    const datosValidos = {
      descripcion: 'Accidente en la vía',
      latitude:    7.89,
      longitude:   -72.50,
      imageUri:    'file://foto.jpg',
      uid:         'user123',
    };

    test('reporta cierre correctamente subiendo imagen', async () => {
      mockStorageRepo.subirImagen.mockResolvedValue('https://imgbb.com/foto.jpg');
      mockCierreRepo.guardar.mockResolvedValue({
        id: 'rep1', ...datosValidos, status: 'pending'
      });
      const cierre = await useCase.reportarCierre(datosValidos);
      expect(mockStorageRepo.subirImagen).toHaveBeenCalledTimes(1);
      expect(mockCierreRepo.guardar).toHaveBeenCalledTimes(1);
      expect(cierre).toBeInstanceOf(Cierre);
    });

    test('lanza DescripcionRequeridaException si descripcion esta vacia', async () => {
      await expect(useCase.reportarCierre({ ...datosValidos, descripcion: '' }))
        .rejects.toThrow(DescripcionRequeridaException);
    });

    test('lanza FotoRequeridaException si no hay imagen', async () => {
      await expect(useCase.reportarCierre({ ...datosValidos, imageUri: null }))
        .rejects.toThrow(FotoRequeridaException);
    });
  });

  // ── aprobarCierre ─────────────────────────────────────
  describe('aprobarCierre', () => {
    test('llama cambiarEstado con approved', async () => {
      mockCierreRepo.cambiarEstado.mockResolvedValue();
      await useCase.aprobarCierre('id1');
      expect(mockCierreRepo.cambiarEstado).toHaveBeenCalledWith('id1', 'approved');
    });
  });

  // ── rechazarCierre ────────────────────────────────────
  describe('rechazarCierre', () => {
    test('llama eliminar con el id correcto', async () => {
      mockCierreRepo.eliminar.mockResolvedValue();
      await useCase.rechazarCierre('id1');
      expect(mockCierreRepo.eliminar).toHaveBeenCalledWith('id1');
    });
  });

  // ── eliminarCierre ────────────────────────────────────
  describe('eliminarCierre', () => {
    test('llama eliminar con el id correcto', async () => {
      mockCierreRepo.eliminar.mockResolvedValue();
      await useCase.eliminarCierre('id1');
      expect(mockCierreRepo.eliminar).toHaveBeenCalledWith('id1');
    });
  });
});