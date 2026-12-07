// src/core/format.js — Formateo de salida (FR-011, SC-010)
// Módulo puro sin dependencias del DOM, testeable con node --test

import { CERO_ABSOLUTO } from './units.js';

/**
 * Formatea un número para mostrar:
 * - Máximo 4 decimales
 * - Coma decimal (no punto)
 * - Sin ceros finales después de la coma
 * - Signo menos U+2212 (−) para negativos
 * - Sin notación exponencial (usa Intl.NumberFormat)
 * @param {number} valor - Número a formatear
 * @returns {string} String formateado
 */
export function formatearResultado(valor) {
  // 1. Redondear a 4 decimales
  const redondeado = Math.round(valor * 10000) / 10000;

  // 2. Normalizar -0 a 0 (evita "−0")
  const normalizado = redondeado === 0 ? 0 : redondeado;

  // 3. Usar Intl.NumberFormat para evitar notación exponencial
  // maximumFractionDigits: 4, useGrouping: false para sin separador de miles
  const formatter = new Intl.NumberFormat('es-ES', {
    maximumFractionDigits: 4,
    minimumFractionDigits: 0,
    useGrouping: false,
  });
  let str = formatter.format(normalizado);

  // 4. Eliminar ceros finales después de la coma (Intl puede dejar .0000)
  if (str.includes(',')) {
    str = str.replace(/,0+$/, '');
    // 5. Si termina en coma, eliminar la coma
    if (str.endsWith(',')) {
      str = str.slice(0, -1);
    }
  }

  // 6. Reemplazar menos ASCII por menos Unicode U+2212
  str = str.replace('-', '−');

  return str;
}

/**
 * Formatea el límite de cero absoluto para mensajes de error.
 * @param {'C'|'F'|'K'} unidad - Unidad de temperatura
 * @returns {string} String formateado con coma decimal y signo menos U+2212
 */
export function formatearCeroAbsoluto(unidad) {
  const limite = CERO_ABSOLUTO[unidad];
  if (limite === undefined) {
    throw new Error(`Unidad de temperatura no válida: ${unidad}`);
  }

  // Redondear a 2 decimales para cero absoluto
  const redondeado = Math.round(limite * 100) / 100;
  let str = redondeado.toString().replace('.', ',').replace('-', '−');

  if (unidad === 'K') {
    return `${str} K`;
  }
  if (unidad === 'C') {
    return `${str} °C`;
  }
  if (unidad === 'F') {
    return `${str} °F`;
  }
  return `${str} ${unidad}`;
}