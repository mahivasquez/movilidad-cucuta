import { Usuario } from '../models/Usuario';

export class AuthUseCase {

  constructor(authRepo) {
    this.authRepo = authRepo;
  }

  async iniciarSesion(email, password) {
    const { uid, email: e } = await this.authRepo.iniciarSesion(email, password);
    const role              = await this.authRepo.obtenerRolDeUsuario(uid);
    return new Usuario({ uid, email: e, role });
  }

  async registrar(email, password) {
    const { uid, email: e } = await this.authRepo.registrar(email, password);
    await this.authRepo.guardarUsuario(uid, { uid, email: e, role: 'user' });
    return new Usuario({ uid, email: e, role: 'user' });
  }

  cerrarSesion() {
    return this.authRepo.cerrarSesion();
  }

  escucharCambiosDeAuth(callback) {
    return this.authRepo.escucharCambios(async (firebaseUser) => {
      if (!firebaseUser) return callback(null);
      const role = await this.authRepo.obtenerRolDeUsuario(firebaseUser.uid);
      callback(new Usuario({ uid: firebaseUser.uid, email: firebaseUser.email, role }));
    });
  }

  obtenerUsuarioActual() {
    const fb = this.authRepo.obtenerUsuarioActual();
    if (!fb) return null;
    return new Usuario({ uid: fb.uid, email: fb.email });
  }
}