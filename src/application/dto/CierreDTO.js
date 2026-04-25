// src/application/dto/CierreDTO.js
// Lo que la UI envía al crear un cierre oficial
export const crearCierreOficialDTO = ({ tipo, descripcion, startPoint, endPoint }) =>
  ({ tipo, descripcion, startPoint, endPoint });

// Lo que la UI envía al reportar un cierre de usuario
export const reportarCierreDTO = ({ descripcion, latitude, longitude, imageUri, uid }) =>
  ({ descripcion, latitude, longitude, imageUri, uid });

// actualiza cierre
export const actualizarCierreDTO = ({ descripcion, tipo, latitude, longitude, imageUri }) => {
  const dto = {};
  if (descripcion !== undefined) dto.descripcion = descripcion;
  if (tipo        !== undefined) dto.tipo        = tipo;
  if (latitude    !== undefined) dto.latitude    = parseFloat(latitude);
  if (longitude   !== undefined) dto.longitude   = parseFloat(longitude);
  if (imageUri    !== undefined) dto.imageUri    = imageUri;
  return dto;
};