// src/core/validate.js — Validación de entrada (FR-003, FR-008, FR-009, FR-010, SC-011, SC-012)
// Módulo puro sin dependencias del DOM, testeable con node --test

import { CATEGORIAS, CERO_ABSOLUTO } from './units.js';

/**
 * Códigos de error estandarizados
 */
export const CODIGOS_ERROR = {
  VACIO: 'VACIO',
  NO_NUMERICO: 'NO_NUMERICO',
  FORMATO_INVALIDO: 'FORMATO_INVALIDO',
  VALOR_DEMASIADO_GRANDE: 'VALOR_DEMASIADO_GRANDE',
  NEGATIVO_NO_PERMITIDO: 'NEGATIVO_NO_PERMITIDO',
  BAJO_CERO_ABSOLUTO: 'BAJO_CERO_ABSOLUTO'
};

/**
 * Mensajes de error estandarizados
 */
export const MENSAJES_ERROR = {
  [CODIGOS_ERROR.VACIO]: 'Ingrese un valor numérico',
  [CODIGOS_ERROR.NO_NUMERICO]: 'El valor debe ser numérico',
  [CODIGOS_ERROR.FORMATO_INVALIDO]: 'Formato invalido',
  [CODIGOS_ERROR.VALOR_DEMASIADO_GRANDE]: 'Valor demasiado grande',
  [CODIGOS_ERROR.NEGATIVO_NO_PERMITIDO]: 'El valor no puede ser negativo',
  [CODIGOS_ERROR.BAJO_CERO_ABSOLUTO]: (limite, unidad) => `Valor bajo cero absoluto (${limite} ${unidad})`
};

/**
 * Valida y parsea una entrada de texto del usuario.
 * @param {string} entrada - String crudo del input (ej: "1,5", "10", "-5", "abc")
 * @param {string} categoria - Categoría para reglas específicas (negativos, cero absoluto)
 * @param {string} unidadOrigen - Unidad de origen (requerida para validar cero absoluto en temperatura)
 * @returns {ValidacionResultado} { valido, valorParseado, mensajeError }
 */
export function validarEntrada(entrada, categoria, unidadOrigen) {
  // Validar categoría
  const cat = CATEGORIAS[categoria];
  if (!cat) {
    throw new Error(`Categoría inválida: ${categoria}`);
  }

  // Paso 1: Trim whitespace
  const trimmed = entrada.trim();

  // Paso 2: Vacío
  if (trimmed === '') {
    return {
      valido: false,
      valorParseado: null,
      mensajeError: MENSAJES_ERROR[CODIGOS_ERROR.VACIO]
    };
  }

  // Paso 3: Caracteres permitidos (solo dígitos, coma, punto, signo menos)
  const regexCaracteres = /^[-−]?[\d.,]+$/;
  if (!regexCaracteres.test(trimmed)) {
    return {
      valido: false,
      valorParseado: null,
      mensajeError: MENSAJES_ERROR[CODIGOS_ERROR.NO_NUMERICO]
    };
  }

  // Paso 4: Estructura válida (un único separador, no mezcla coma/punto, no consecutivos)
  const regexEstructura = /^[-−]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/;
  if (!regexEstructura.test(trimmed)) {
    return {
      valido: false,
      valorParseado: null,
      mensajeError: MENSAJES_ERROR[CODIGOS_ERROR.FORMATO_INVALIDO]
    };
  }

  // Paso 5: Normalizar y parsear
  // Reemplazar coma por punto y signo menos Unicode por ASCII
  const normalizada = trimmed.replace(',', '.').replace('−', '-');
  const valor = parseFloat(normalizada);

  // Fallback por si parseFloat falla (NaN)
  if (isNaN(valor)) {
    return {
      valido: false,
      valorParseado: null,
      mensajeError: MENSAJES_ERROR[CODIGOS_ERROR.NO_NUMERICO]
    };
  }

  // Paso 6: Rango absoluto máximo 1e15
  if (Math.abs(valor) > 1e15) {
    return {
      valido: false,
      valorParseado: null,
      mensajeError: MENSAJES_ERROR[CODIGOS_ERROR.VALOR_DEMASIADO_GRANDE]
    };
  }

  // Paso 7: Reglas por categoría
  if (!cat.permiteNegativos && valor < 0) {
    // Longitud y Peso no admiten negativos
    return {
      valido: false,
      valorParseado: null,
      mensajeError: MENSAJES_ERROR[CODIGOS_ERROR.NEGATIVO_NO_PERMITIDO]
    };
  }

  if (categoria === 'temperatura') {
    const limite = CERO_ABSOLUTO[unidadOrigen];
    if (limite !== undefined && valor < limite) {
      // Formatear límite con coma decimal y signo menos U+2212 para mensaje
      const limiteFormateado = formatearLimiteCeroAbsoluto(limite, unidadOrigen);
      return {
        valido: false,
        valorParseado: null,
        mensajeError: `Valor bajo cero absoluto (${limiteFormateado})`
      };
    }
  }

  // Paso 8: Éxito
  return {
    valido: true,
    valorParseado: valor,
    mensajeError: null
  };
}

/**
 * Formatea un límite de cero absoluto para mensajes de error
 * Usa coma decimal y signo menos U+2212
 * Retorna string completo ej: "−273,15 °C", "−459,67 °F", "0 K"
 */
function formatearLimiteCeroAbsoluto(limite, unidad) {
  // Redondear a 2 decimales para cero absoluto (ej: -273.15, -459.67)
  const redondeado = Math.round(limite * 100) / 100;
  const str = redondeado.toString().replace('.', ',').replace('-', '−');
  if (unidad === 'K') return `${str} K`;
  if (unidad === 'C') return `${str} °C`;
  if (unidad === 'F') return `${str} °F`;
  return `${str} ${unidad}`;
}