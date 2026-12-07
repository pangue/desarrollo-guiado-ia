// src/core/index.js — API pública del módulo core (contracts/core-api.md)
// Re-exporta todas las funciones públicas de units, convert, validate, format

export {
  // Unidades y categorías
  UNIDADES,
  CATEGORIAS,
  FORMULAS_TEMPERATURA,
  CERO_ABSOLUTO,
  getCategorias,
  getUnidades,
  getUnidadBase,
  getNombreUnidad,
  getSimboloVisible,
} from './units.js';

export {
  // Conversión
  convertir,
} from './convert.js';

export {
  // Validación
  validarEntrada,
  CODIGOS_ERROR,
  MENSAJES_ERROR,
} from './validate.js';

export {
  // Formato
  formatearResultado,
  formatearCeroAbsoluto,
} from './format.js';