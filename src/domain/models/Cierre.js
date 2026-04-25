export class Cierre {
  constructor(data) {
    this.id             = data.id             ?? null;
    // Compatibilidad: datos viejos usan 'type', nuevos usan 'tipo'
    this.tipo           = data.tipo           ?? data.type        ?? null;
    // Compatibilidad: datos viejos usan 'description', nuevos usan 'descripcion'
    this.descripcion    = data.descripcion    ?? data.description ?? null;
    this.startLat       = data.startLat       ?? null;
    this.startLng       = data.startLng       ?? null;
    this.endLat         = data.endLat         ?? null;
    this.endLng         = data.endLng         ?? null;
    this.latitude       = data.latitude       ?? null;
    this.longitude      = data.longitude      ?? null;
    this.status         = data.status         ?? 'pending';
    this.imageUrl       = data.imageUrl       ?? null;
    this.createdByAdmin = data.createdByAdmin ?? false;
    this.createdAt      = data.createdAt      ?? null;
    this.uid            = data.uid            ?? null;
  }

  estaAprobado()  { return this.status === 'approved'; }
  estaPendiente() { return this.status === 'pending';  }
  esOficial()     { return this.createdByAdmin === true; }

  get coordenada() {
    if (this.startLat != null && this.endLat != null) {
      return {
        latitude:  (this.startLat + this.endLat) / 2,
        longitude: (this.startLng + this.endLng) / 2,
      };
    }
    return { latitude: this.latitude, longitude: this.longitude };
  }

  static TIPOS = ['obra', 'accidente', 'evento', 'emergencia'];

  static COLORES = {
    obra:       'orange',
    accidente:  'red',
    evento:     'blue',
    emergencia: 'purple',
  };

  static ICONOS = {
    obra:       '🚧',
    accidente:  '❗',
    evento:     '🎉',
    emergencia: '⚠️',
  };

  get color() { return Cierre.COLORES[this.tipo] || 'gray'; }
  get icono() { return Cierre.ICONOS[this.tipo]  || '🚧';  }

  get fechaFormateada() {
    if (!this.createdAt) return 'No disponible';
    const ts = this.createdAt.seconds
      ? new Date(this.createdAt.seconds * 1000)
      : new Date(this.createdAt);
    return ts.toLocaleString('es-CO');
  }
}