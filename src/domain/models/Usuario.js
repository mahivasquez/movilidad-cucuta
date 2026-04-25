// src/domain/models/Usuario.js
export class Usuario {
  constructor({ uid, email, role, createdAt }) {
    this.uid       = uid;
    this.email     = email;
    this.role      = role ?? 'user';
    this.createdAt = createdAt ?? null;
  }

  // Lógica de dominio — reemplaza el email hardcodeado de tus screens
  esAdmin() { return this.role === 'admin'; }
  esUsuario() { return this.role === 'user'; }
}