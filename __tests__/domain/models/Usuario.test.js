import { Usuario } from '../../../src/domain/models/Usuario';

describe('Usuario — modelo de dominio', () => {

  test('crea un usuario con datos correctos', () => {
    const usuario = new Usuario({ uid: 'u1', email: 'test@test.com', role: 'user' });
    expect(usuario.uid).toBe('u1');
    expect(usuario.email).toBe('test@test.com');
    expect(usuario.role).toBe('user');
  });

  test('esAdmin() retorna true si role es admin', () => {
    const usuario = new Usuario({ uid: 'u1', email: 'admin@test.com', role: 'admin' });
    expect(usuario.esAdmin()).toBe(true);
  });

  test('esAdmin() retorna false si role es user', () => {
    const usuario = new Usuario({ uid: 'u1', email: 'user@test.com', role: 'user' });
    expect(usuario.esAdmin()).toBe(false);
  });

  test('esUsuario() retorna true si role es user', () => {
    const usuario = new Usuario({ uid: 'u1', email: 'user@test.com', role: 'user' });
    expect(usuario.esUsuario()).toBe(true);
  });

  test('role por defecto es user cuando no se especifica', () => {
    const usuario = new Usuario({ uid: 'u1', email: 'test@test.com' });
    expect(usuario.role).toBe('user');
    expect(usuario.esUsuario()).toBe(true);
    expect(usuario.esAdmin()).toBe(false);
  });
});