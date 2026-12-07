// src/core/convert.js — Motor de conversión (FR-004, FR-005, FR-006, FR-007, FR-019, SC-009)
// Módulo puro sin dependencias del DOM, testeable con node --test

import { UNIDADES, CATEGORIAS, FORMULAS_TEMPERATURA } from './units.js';

/**
 * Convierte un valor entre dos unidades de la misma categoría.
 * @param {number} valor - Valor numérico ya validado
 * @param {string} unidadOrigen - Símbolo de unidad origen
 * @param {string} unidadDestino - Símbolo de unidad destino
 * @param {string} categoria - Categoría (debe coincidir con ambas unidades)
 * @returns {number} Valor convertido (precisión completa, sin redondear)
 * @throws {Error} Si unidades no pertenecen a la categoría o categoría inválida
 */
export function convertir(valor, unidadOrigen, unidadDestino, categoria) {
  // Validar categoría
  const cat = CATEGORIAS[categoria];
  if (!cat) {
    throw new Error(`Categoría inválida: ${categoria}`);
  }

  // Validar que ambas unidades pertenecen a la categoría
  const uOrigen = UNIDADES[unidadOrigen];
  const uDestino = UNIDADES[unidadDestino];

  if (!uOrigen || uOrigen.categoria !== categoria) {
    throw new Error(`Unidad ${unidadOrigen} no válida para ${categoria}`);
  }
  if (!uDestino || uDestino.categoria !== categoria) {
    throw new Error(`Unidad ${unidadDestino} no válida para ${categoria}`);
  }

  // Identidad: misma unidad origen/destino
  if (unidadOrigen === unidadDestino) {
    return valor;
  }

  // Conversión de temperatura: usar fórmulas vía Kelvin
  if (categoria === 'temperatura') {
    return convertirTemperatura(valor, unidadOrigen, unidadDestino);
  }

  // Conversión de longitud/peso: usar factores a unidad base
  return convertirConFactores(valor, unidadOrigen, unidadDestino);
}

/**
 * Convierte temperatura usando fórmulas vía Kelvin
 * Algoritmo: origen → Kelvin → destino
 */
function convertirTemperatura(valor, origen, destino) {
  // Primero convertir origen a Kelvin
  let valorEnKelvin;
  if (origen === 'K') {
    valorEnKelvin = valor;
  } else if (origen === 'C') {
    valorEnKelvin = FORMULAS_TEMPERATURA['C->K'](valor);
  } else if (origen === 'F') {
    valorEnKelvin = FORMULAS_TEMPERATURA['F->K'](valor);
  } else {
    throw new Error(`Unidad de temperatura no soportada: ${origen}`);
  }

  // Luego convertir Kelvin a destino
  if (destino === 'K') {
    return valorEnKelvin;
  } else if (destino === 'C') {
    return FORMULAS_TEMPERATURA['K->C'](valorEnKelvin);
  } else if (destino === 'F') {
    return FORMULAS_TEMPERATURA['K->F'](valorEnKelvin);
  } else {
    throw new Error(`Unidad de temperatura no soportada: ${destino}`);
  }
}

/**
 * Convierte longitud/peso usando factores a unidad base
 * Algoritmo: valor * factor[origen] / factor[destino]
 */
function convertirConFactores(valor, origen, destino) {
  const factorOrigen = UNIDADES[origen].factorAUnidadBase;
  const factorDestino = UNIDADES[destino].factorAUnidadBase;

  // factorAUnidadBase nunca es null para longitud/peso (validado arriba)
  const valorEnBase = valor * factorOrigen;
  return valorEnBase / factorDestino;
}