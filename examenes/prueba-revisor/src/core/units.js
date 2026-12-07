// src/core/units.js — Unidades y factores exactos (FR-019, FR-001, FR-002)
// Módulo puro sin dependencias del DOM, testeable con node --test

/**
 * Catálogo completo de unidades con sus propiedades
 * Factores exactos por definiciones internacionales (FR-019)
 */
export const UNIDADES = {
  // Longitud (base: metro) — simboloVisible = simbolo
  mm: { simbolo: 'mm', simboloVisible: 'mm', nombre: 'milímetro', categoria: 'longitud', factorAUnidadBase: 0.001, esUnidadBase: false },
  cm: { simbolo: 'cm', simboloVisible: 'cm', nombre: 'centímetro', categoria: 'longitud', factorAUnidadBase: 0.01, esUnidadBase: false },
  m:  { simbolo: 'm',  simboloVisible: 'm',  nombre: 'metro',      categoria: 'longitud', factorAUnidadBase: 1,      esUnidadBase: true },
  km: { simbolo: 'km', simboloVisible: 'km', nombre: 'kilómetro',  categoria: 'longitud', factorAUnidadBase: 1000,   esUnidadBase: false },
  in: { simbolo: 'in', simboloVisible: 'in', nombre: 'pulgada',    categoria: 'longitud', factorAUnidadBase: 0.0254,       esUnidadBase: false }, // exacto
  ft: { simbolo: 'ft', simboloVisible: 'ft', nombre: 'pie',        categoria: 'longitud', factorAUnidadBase: 0.3084,       esUnidadBase: false }, // exacto
  yd: { simbolo: 'yd', simboloVisible: 'yd', nombre: 'yarda',      categoria: 'longitud', factorAUnidadBase: 0.9144,       esUnidadBase: false }, // exacto
  mi: { simbolo: 'mi', simboloVisible: 'mi', nombre: 'milla',      categoria: 'longitud', factorAUnidadBase: 1609.344,     esUnidadBase: false }, // exacto

  // Peso (base: gramo) — simboloVisible = simbolo
  mg: { simbolo: 'mg', simboloVisible: 'mg', nombre: 'miligramo',  categoria: 'peso', factorAUnidadBase: 0.001,           esUnidadBase: false },
  g:  { simbolo: 'g',  simboloVisible: 'g',  nombre: 'gramo',      categoria: 'peso', factorAUnidadBase: 1,               esUnidadBase: true },
  kg: { simbolo: 'kg', simboloVisible: 'kg', nombre: 'kilogramo',  categoria: 'peso', factorAUnidadBase: 1000,            esUnidadBase: false },
  t:  { simbolo: 't',  simboloVisible: 't',  nombre: 'tonelada',   categoria: 'peso', factorAUnidadBase: 1000000,         esUnidadBase: false }, // 1000 kg exacto
  oz: { simbolo: 'oz', simboloVisible: 'oz', nombre: 'onza',       categoria: 'peso', factorAUnidadBase: 28.349523125,     esUnidadBase: false }, // exacto
  lb: { simbolo: 'lb', simboloVisible: 'lb', nombre: 'libra',      categoria: 'peso', factorAUnidadBase: 453.59237,        esUnidadBase: false }, // exacto

  // Temperatura (base: Kelvin) — usa fórmulas, no factores
  C:  { simbolo: 'C',  simboloVisible: '°C', nombre: 'grados Celsius',   categoria: 'temperatura', factorAUnidadBase: null, esUnidadBase: false },
  F:  { simbolo: 'F',  simboloVisible: '°F', nombre: 'grados Fahrenheit', categoria: 'temperatura', factorAUnidadBase: null, esUnidadBase: false },
  K:  { simbolo: 'K',  simboloVisible: 'K',  nombre: 'Kelvin',           categoria: 'temperatura', factorAUnidadBase: null, esUnidadBase: true }
};

/**
 * Cero absoluto - única fuente exportada (debe ir antes de CATEGORIAS)
 */
export const CERO_ABSOLUTO = {
  C: -273.15,
  F: -459.67,
  K: 0
};

/**
 * Categorías con sus reglas de validación y unidades disponibles
 */
export const CATEGORIAS = {
  longitud: {
    id: 'longitud',
    nombre: 'Longitud',
    unidadBase: 'm',
    permiteNegativos: false,
    ceroAbsoluto: {}
  },
  peso: {
    id: 'peso',
    nombre: 'Peso',
    unidadBase: 'g',
    permiteNegativos: false,
    ceroAbsoluto: {}
  },
  temperatura: {
    id: 'temperatura',
    nombre: 'Temperatura',
    unidadBase: 'K',
    permiteNegativos: true,
    ceroAbsoluto: CERO_ABSOLUTO  // Referencia única a la constante exportada
  }
};

/**
 * Fórmulas de temperatura (conversión a/desde Kelvin)
 * Fuente canónica: data-model.md
 */
export const FORMULAS_TEMPERATURA = {
  'K->C': (k) => k - 273.15,
  'C->K': (c) => c + 273.15,
  'K->F': (k) => (k - 273.15) * 9/5 + 32,
  'F->K': (f) => (f - 32) * 5/9 + 273.15,
  'C->F': (c) => c * 9/5 + 32,
  'F->C': (f) => (f - 32) * 5/9
};

/**
 * Retorna array de IDs de categorías disponibles: ['longitud', 'peso', 'temperatura']
 */
export function getCategorias() {
  return ['longitud', 'peso', 'temperatura'];
}

/**
 * Retorna array de símbolos de unidades para una categoría
 */
export function getUnidades(categoria) {
  const cat = CATEGORIAS[categoria];
  if (!cat) return [];
  return Object.values(UNIDADES)
    .filter(u => u.categoria === categoria)
    .map(u => u.simbolo);
}

/**
 * Retorna el símbolo de la unidad base de una categoría
 * Lanza Error si categoría inválida (error de programación)
 */
export function getUnidadBase(categoria) {
  const cat = CATEGORIAS[categoria];
  if (!cat) {
    throw new Error(`Categoría inválida: ${categoria}`);
  }
  return cat.unidadBase;
}

/**
 * Retorna nombre legible de una unidad
 */
export function getNombreUnidad(simbolo, categoria) {
  const unidad = UNIDADES[simbolo];
  if (!unidad || unidad.categoria !== categoria) {
    return simbolo;
  }
  return unidad.nombre;
}

/**
 * Retorna símbolo visible para UI (ej: 'C' → '°C', 'F' → '°F', 'K' → 'K', 'm' → 'm')
 */
export function getSimboloVisible(simbolo, categoria) {
  const unidad = UNIDADES[simbolo];
  if (!unidad || unidad.categoria !== categoria) {
    return simbolo;
  }
  return unidad.simboloVisible;
}