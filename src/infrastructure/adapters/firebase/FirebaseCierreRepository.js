import {
  collection, addDoc, doc, getDoc, getDocs,
  updateDoc, deleteDoc, query, where,
  onSnapshot, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../config/firebase';

export class FirebaseCierreRepository {

  escucharAprobados(callback) {
    const q = query(collection(db, 'reports'), where('status', '==', 'approved'));
    return onSnapshot(q, (snap) =>
      callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
  }

  async obtenerPendientes() {
    const q    = query(collection(db, 'reports'), where('status', '==', 'pending'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  async obtenerPorId(id) {
    const snap = await getDoc(doc(db, 'reports', id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() };
  }

  async guardar(datos) {
    const ref = await addDoc(collection(db, 'reports'), {
      ...datos,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...datos };
  }

  actualizar(id, datos)     { return updateDoc(doc(db, 'reports', id), datos); }
  cambiarEstado(id, estado) { return updateDoc(doc(db, 'reports', id), { status: estado }); }
  eliminar(id)              { return deleteDoc(doc(db, 'reports', id)); }
}