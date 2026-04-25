import { SecurityGuard }                from '../../../src/infrastructure/security/SecurityGuard';
import { tokenService }                 from '../../../src/infrastructure/security/TokenService';
import { UsuarioNoAutorizadoException } from '../../../src/domain/exceptions/DomainException';

// Mock del tokenService
jest.mock('../../../src/infrastructure/security/TokenService', () => ({
  tokenService: {
    estaAutenticado: jest.fn(),
    obtenerClaims:   jest.fn(),
  },
}));

describe('SecurityGuard — seguridad JWT', () => {

  beforeEach(() => jest.clearAllMocks());

  // ── requireAuth ──────────────────────────────────────────
  describe('requireAuth', () => {
    test('no lanza error si el usuario está autenticado', async () => {
      tokenService.estaAutenticado.mockResolvedValue(true);
      await expect(SecurityGuard.requireAuth()).resolves.not.toThrow();
    });

    test('lanza UsuarioNoAutorizadoException si no está autenticado', async () => {
      tokenService.estaAutenticado.mockResolvedValue(false);
      await expect(SecurityGuard.requireAuth())
        .rejects.toThrow(UsuarioNoAutorizadoException);
    });
  });

  // ── requireAdmin ─────────────────────────────────────────
  describe('requireAdmin', () => {
    test('no lanza error si el usuario es admin', async () => {
      tokenService.estaAutenticado.mockResolvedValue(true);
      tokenService.obtenerClaims.mockResolvedValue({ uid: 'u1', role: 'admin' });
      await expect(SecurityGuard.requireAdmin()).resolves.not.toThrow();
    });

    test('lanza UsuarioNoAutorizadoException si el usuario no es admin', async () => {
      tokenService.estaAutenticado.mockResolvedValue(true);
      tokenService.obtenerClaims.mockResolvedValue({ uid: 'u1', role: 'user' });
      await expect(SecurityGuard.requireAdmin())
        .rejects.toThrow(UsuarioNoAutorizadoException);
    });

    test('lanza UsuarioNoAutorizadoException si no está autenticado', async () => {
      tokenService.estaAutenticado.mockResolvedValue(false);
      await expect(SecurityGuard.requireAdmin())
        .rejects.toThrow(UsuarioNoAutorizadoException);
    });
  });

  // ── requireOwner ─────────────────────────────────────────
  describe('requireOwner', () => {
    test('no lanza error si el uid coincide', async () => {
      tokenService.estaAutenticado.mockResolvedValue(true);
      tokenService.obtenerClaims.mockResolvedValue({ uid: 'user123', role: 'user' });
      await expect(SecurityGuard.requireOwner('user123')).resolves.not.toThrow();
    });

    test('no lanza error si es admin aunque uid no coincida', async () => {
      tokenService.estaAutenticado.mockResolvedValue(true);
      tokenService.obtenerClaims.mockResolvedValue({ uid: 'admin1', role: 'admin' });
      await expect(SecurityGuard.requireOwner('user123')).resolves.not.toThrow();
    });

    test('lanza UsuarioNoAutorizadoException si uid no coincide y no es admin', async () => {
      tokenService.estaAutenticado.mockResolvedValue(true);
      tokenService.obtenerClaims.mockResolvedValue({ uid: 'otroUser', role: 'user' });
      await expect(SecurityGuard.requireOwner('user123'))
        .rejects.toThrow(UsuarioNoAutorizadoException);
    });
  });
});