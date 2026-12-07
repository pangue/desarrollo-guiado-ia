// src/core/format.js — Formateo de salida (FR-011, SC-010)
// Módulo puro sin dependencias del DOM, testeable con node --test

import { CERO_ABSOLUTO } from './units.js';

/**
 * Formatea un número para mostrar:
 * - Máximo 4 decimales
 * - Coma decimal (no punto)
 * - Sin ceros finales después de la coma
 * - Signo menos U+2212 (−) para negativos
 * @param {number} valor - Número a formatear
 * @returns {string} String formateado
 */
export function formatearResultado(valor) {
  // 1. Redondear a 4 decimales
  const redondeado = Math.round(valor * 10000) / 10000;

  // 2. Convertir a string con punto decimal
  let str = redondeado.toString();

  // 3. Reemplazar punto por coma
  str = str.replace('.', ',');

  // 4. Eliminar ceros finales después de la coma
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