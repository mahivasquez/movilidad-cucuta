// src/domain/exceptions/DomainException.js
export class DomainException extends Error {
  constructor(message) {
    super(message);
    this.name = 'DomainException';
  }
}

export class CierreNoEncontradoException extends DomainException {
  constructor(id) {
    super(`Cierre con id "${id}" no encontrado`);
    this.name = 'CierreNoEncontradoException';
  }
}

export class UsuarioNoAutorizadoException extends DomainException {
  constructor() {
    super('Solo los administradores pueden realizar esta acción');
    this.name = 'UsuarioNoAutorizadoException';
  }
}

export class DescripcionRequeridaException extends DomainException {
  constructor() {
    super('La descripción del cierre es obligatoria');
    this.name = 'DescripcionRequeridaException';
  }
}

export class PuntosDeRutaRequeridosException extends DomainException {
  constructor() {
    super('Debes seleccionar el punto de inicio y fin del cierre');
    this.name = 'PuntosDeRutaRequeridosException';
  }
}

export class FotoRequeridaException extends DomainException {
  constructor() {
    super('Debes tomar una foto como evidencia del cierre');
    this.name = 'FotoRequeridaException';
  }
}