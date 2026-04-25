import { Cierre } from '../models/Cierre';
import {
  DescripcionRequeridaException,
  PuntosDeRutaRequeridosException,
  FotoRequeridaException,
  CierreNoEncontradoException,
} from '../exceptions/DomainException';

export class CierreUseCase {

  constructor(cierreRepo, storageRepo) {
    this.cierreRepo  = cierreRepo;
    this.storageRepo = storageRepo;
  }

  escucharCierresAprobados(onCierres) {
    return this.cierreRepo.escucharAprobados((docs) => {
      onCierres(docs.map((d) => new Cierre(d)));
    });
  }

  async obtenerCierresPendientes() {
    const docs = await this.cierreRepo.obtenerPendientes();
    return docs.map((d) => new Cierre(d));
  }

  async obtenerCierrePorId(id) {
    const doc = await this.cierreRepo.obtenerPorId(id);
    if (!doc) throw new CierreNoEncontradoException(id);
    return new Cierre(doc);
  }

  async reportarCierre({ descripcion, latitude, longitude, imageUri, uid }) {
    if (!descripcion?.trim()) throw new DescripcionRequeridaException();
    if (!imageUri)            throw new FotoRequeridaException();
    const ruta     = `cierres/${uid}_${Date.now()}.jpg`;
    const imageUrl = await this.storageRepo.subirImagen(imageUri, ruta);
    const datos = {
      descripcion: descripcion.trim(),
      latitude, longitude, imageUrl, uid,
      status:         'pending',
      createdByAdmin: false,
      createdAt:      new Date(),
    };
    const resultado = await this.cierreRepo.guardar(datos);
    return new Cierre(resultado);
  }

  async crearCierreOficial({ tipo, descripcion, startPoint, endPoint }) {
    if (!descripcion?.trim()) throw new DescripcionRequeridaException();
    if (!startPoint || !endPoint) throw new PuntosDeRutaRequeridosException();
    const datos = {
      tipo,
      descripcion: descripcion.trim(),
      startLat:       startPoint.latitude,
      startLng:       startPoint.longitude,
      endLat:         endPoint.latitude,
      endLng:         endPoint.longitude,
      status:         'approved',
      createdByAdmin: true,
      createdAt:      new Date(),
    };
    const resultado = await this.cierreRepo.guardar(datos);
    return new Cierre(resultado);
  }

  aprobarCierre(id)        { return this.cierreRepo.cambiarEstado(id, 'approved'); }
  rechazarCierre(id)       { return this.cierreRepo.eliminar(id); }
  eliminarCierre(id)       { return this.cierreRepo.eliminar(id); }

  async actualizarCierre(id, datos) {
    if (datos.descripcion !== undefined && !datos.descripcion?.trim())
      throw new DescripcionRequeridaException();
    if (datos.imageUri && datos.imageUri.startsWith('file://')) {
      datos.imageUrl = await this.storageRepo.subirImagen(datos.imageUri, `reports/${id}.jpg`);
      delete datos.imageUri;
    }
    return this.cierreRepo.actualizar(id, datos);
  }
}