// ============================================================
// GUARD DE SEGURIDAD: SecurityGuard
// Equivalente a @PreAuthorize en Spring Security
// Protege los casos de uso verificando el token antes de ejecutar
// ============================================================

import { tokenService }              from './TokenService';
import { UsuarioNoAutorizadoException } from '../../domain/exceptions/DomainException';

export class SecurityGuard {

  // Verifica que el usuario esté autenticado
  // Equivalente a: @PreAuthorize("isAuthenticated()")
  static async requireAuth() {
    const autenticado = await tokenService.estaAutenticado();
    if (!autenticado) {
      throw new UsuarioNoAutorizadoException();
    }
  }

  // Verifica que el usuario tenga rol admin
  // Equivalente a: @PreAuthorize("hasRole('ADMIN')")
  static async requireAdmin() {
    await SecurityGuard.requireAuth();
    const claims = await tokenService.obtenerClaims();
    if (claims?.role !== 'admin') {
      throw new UsuarioNoAutorizadoException();
    }
  }

  // Verifica que el recurso pertenezca al usuario
  // Equivalente a: @PreAuthorize("#id == authentication.principal.id")
  static async requireOwner(uid) {
    await SecurityGuard.requireAuth();
    const claims = await tokenService.obtenerClaims();
    if (claims?.uid !== uid && claims?.role !== 'admin') {
      throw new UsuarioNoAutorizadoException();
    }
  }
}