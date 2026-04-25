
const IMGBB_API_KEY = 'f349be3be18944b2693faab15885ca3f'; 

export class ImgBBStorageRepository {

  async subirImagen(uri, ruta) {
    // Convierte la imagen a base64
    const response   = await fetch(uri);
    const blob       = await response.blob();
    const base64     = await this._blobToBase64(blob);
    // Quita el prefijo "data:image/jpeg;base64,"
    const base64Data = base64.split(',')[1];

    const formData = new FormData();
    formData.append('image', base64Data);
    formData.append('name', ruta.replace(/\//g, '_'));

    const res = await fetch(
      `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
      { method: 'POST', body: formData }
    );

    if (!res.ok) {
      const error = await res.json();
      throw new Error(`Error subiendo imagen: ${error.error?.message}`);
    }

    const data = await res.json();
    return data.data.url; // URL pública de la imagen
  }

  _blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader  = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}