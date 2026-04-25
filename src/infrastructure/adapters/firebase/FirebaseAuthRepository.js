import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';

export class FirebaseAuthRepository {

  async iniciarSesion(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return { uid: cred.user.uid, email: cred.user.email };
  }

  async registrar(email, password) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    return { uid: cred.user.uid, email: cred.user.email };
  }

  cerrarSesion()            { return signOut(auth); }
  escucharCambios(callback) { return onAuthStateChanged(auth, callback); }
  obtenerUsuarioActual()    { return auth.currentUser; }

  async obtenerRolDeUsuario(uid) {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return 'user';
    return snap.data().role ?? 'user';
  }

  guardarUsuario(uid, datos) {
    return setDoc(doc(db, 'users', uid), {
      ...datos,
      createdAt: serverTimestamp(),
    });
  }
}