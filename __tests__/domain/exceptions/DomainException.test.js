import {
  DomainException,
  CierreNoEncontradoException,
  UsuarioNoAutorizadoException,
  DescripcionRequeridaException,
  PuntosDeRutaRequeridosException,
  FotoRequeridaException,
} from '../../../src/domain/exceptions/DomainException';

describe('DomainException — excepciones de dominio', () => {

  test('DomainException tiene nombre y mensaje correctos', () => {
    const ex = new DomainException('error genérico');
    expect(ex.message).toBe('error genérico');
    expect(ex.name).toBe('DomainException');
  });

  test('CierreNoEncontradoException incluye el id en el mensaje', () => {
    const ex = new CierreNoEncontradoException('abc123');
    expect(ex.message).toContain('abc123');
    expect(ex.name).toBe('CierreNoEncontradoException');
  });

  test('UsuarioNoAutorizadoException tiene mensaje correcto', () => {
    const ex = new UsuarioNoAutorizadoException();
    expect(ex.message).toContain('administradores');
    expect(ex.name).toBe('UsuarioNoAutorizadoException');
  });

  test('DescripcionRequeridaException tiene mensaje correcto', () => {
    const ex = new DescripcionRequeridaException();
    expect(ex.message).toContain('descripción');
    expect(ex.name).toBe('DescripcionRequeridaException');
  });

  test('PuntosDeRutaRequeridosException tiene mensaje correcto', () => {
    const ex = new PuntosDeRutaRequeridosException();
    expect(ex.message).toContain('inicio');
    expect(ex.name).toBe('PuntosDeRutaRequeridosException');
  });

  test('FotoRequeridaException tiene mensaje correcto', () => {
    const ex = new FotoRequeridaException();
    expect(ex.message).toContain('foto');
    expect(ex.name).toBe('FotoRequeridaException');
  });
});