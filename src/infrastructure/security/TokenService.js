export class TokenService {

  async obtenerToken() {
    const { auth } = await import('../config/firebase');
    const usuario = auth.currentUser;
    if (!usuario) return null;
    return usuario.getIdToken(false);
  }

  async renovarToken() {
    const { auth } = await import('../config/firebase');
    const usuario = auth.currentUser;
    if (!usuario) return null;
    return usuario.getIdToken(true);
  }

  async estaAutenticado() {
    try {
      const token = await this.obtenerToken();
      return token !== null;
    } catch {
      return false;
    }
  }

  async obtenerClaims() {
    const { auth } = await import('../config/firebase');
    const usuario = auth.currentUser;
    if (!usuario) return null;
    const result = await usuario.getIdTokenResult();
    return {
      uid:   result.claims.sub,
      email: result.claims.email,
      role:  result.claims.role ?? 'user',
    };
  }
}

export const tokenService = new TokenService();