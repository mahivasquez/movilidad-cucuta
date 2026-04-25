import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export class FirebaseStorageRepository {

  constructor() {
    this._storage = getStorage();
  }

  async subirImagen(uri, ruta) {
    const response = await fetch(uri);
    const blob     = await response.blob();
    const fileRef  = ref(this._storage, ruta);
    await uploadBytes(fileRef, blob);
    return getDownloadURL(fileRef);
  }
}