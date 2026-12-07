# Core Module API Contract

**Feature**: Conversor de Unidades Web
**Module**: `src/core/index.js` (ES Module)
**Date**: 2026-11-23

---

## Tipos TypeScript (documentación)

```typescript
type Categoria = 'longitud' | 'peso' | 'temperatura';
type UnidadSimbolo = string; // 'm', 'ft', 'kg', 'oz', 'C', 'F', 'K', etc.

interface UnidadesPorCategoria {
  [categoria: string]: UnidadSimbolo[];
}

interface UnidadInfo {
  simbolo: UnidadSimbolo;
  simboloVisible: string;
  nombre: string;
  categoria: Categoria;
  factorAUnidadBase: number | null;
  esUnidadBase: boolean;
}
interface ValidacionResultado {
  valido: boolean;
  valorParseado: number | null;
  mensajeError: string | null;
}

interface CoreAPI {
  // === Categorías y Unidades ===
  
  /** Retorna array de IDs de categorías disponibles: ['longitud', 'peso', 'temperatura'] */
  getCategorias(): Categoria[];
  
  /** Retorna array de símbolos de unidades para una categoría */
  getUnidades(categoria: Categoria): UnidadSimbolo[];
  
  /** Retorna el símbolo de la unidad base de una categoría */
  getUnidadBase(categoria: Categoria): UnidadSimbolo;
  
  /** Retorna nombre legible de una unidad */
  getNombreUnidad(simbolo: UnidadSimbolo, categoria: Categoria): string;

  /** Retorna símbolo visible para UI (ej: 'C' → '°C', 'F' → '°F', 'K' → 'K', 'm' → 'm') */
  getSimboloVisible(simbolo: UnidadSimbolo, categoria: Categoria): string;
  
  // === Conversión ===
  
  /**
   * Convierte un valor entre dos unidades de la misma categoría.
   * @param valor - Valor numérico ya validado
   * @param unidadOrigen - Símbolo de unidad origen
   * @param unidadDestino - Símbolo de unidad destino
   * @param categoria - Categoría (debe coincidir con ambas unidades)
   * @returns Valor convertido (number, precisión completa)
   * @throws Error si unidades no pertenecen a la categoría o categoría inválida
   */
  convertir(
    valor: number,
    unidadOrigen: UnidadSimbolo,
    unidadDestino: UnidadSimbolo,
    categoria: Categoria
  ): number;
  
  // === Validación ===
  
  /**
   * Valida y parsea una entrada de texto del usuario.
   * @param entrada - String crudo del input (ej: "1,5", "10", "-5", "abc")
   * @param categoria - Categoría para reglas específicas (negativos, cero absoluto)
   * @param unidadOrigen - Unidad de origen (requerida para validar cero absoluto en temperatura)
   * @returns ValidacionResultado con valido, valorParseado, mensajeError
   */
  validarEntrada(
    entrada: string,
    categoria: Categoria,
    unidadOrigen: UnidadSimbolo
  ): ValidacionResultado;
  
  // === Formato ===
  
  /**
   * Formatea un número para mostrar: máx 4 decimales, coma decimal, sin ceros finales.
   * Signo menos usa U+2212 (−).
   * @param valor - Número a formatear
   * @returns String formateado (ej: 10 → "10", 32.8084 → "32,8084", 1.5 → "1,5", -273.15 → "−273,15")
   */
  formatearResultado(valor: number): string;
  
  /**
   * Formatea el límite de cero absoluto para mensajes de error.
   * @param unidad - Unidad de temperatura ('C', 'F', 'K')
   * @returns String formateado con coma decimal y signo menos U+2212 (ej: "−273,15 °C")
   */
  formatearCeroAbsoluto(unidad: 'C' | 'F' | 'K'): string;
}
```

---

## Comportamiento Detallado

### `getCategorias()`
- **Retorno**: `['longitud', 'peso', 'temperatura']` (orden fijo)
- **Complejidad**: O(1)

### `getUnidades(categoria)`
| Categoria | Retorno |
|-----------|---------|
| 'longitud' | `['mm', 'cm', 'm', 'km', 'in', 'ft', 'yd', 'mi']` |
| 'peso' | `['mg', 'g', 'kg', 't', 'oz', 'lb']` |
| 'temperatura' | `['C', 'F', 'K']` |
| otra | `[]` |

### `getUnidadBase(categoria)`
| Categoria | Retorno |
|-----------|---------|
| 'longitud' | 'm' |
| 'peso' | 'g' |
| 'temperatura' | 'K' |

### `convertir(valor, origen, destino, categoria)`
**Algoritmo**:
1. Validar que `origen` y `destino` existen en `categoria`
2. Si `origen === destino`: retornar `valor`
3. Si `categoria === 'temperatura'`: usar fórmulas vía Kelvin (ver **Fórmulas de temperatura** en data-model.md, fuente canónica):
   - K → C: `k - 273.15`
   - C → K: `c + 273.15`
   - K → F: `(k - 273.15) * 9/5 + 32`
   - F → K: `(f - 32) * 5/9 + 273.15`
   - C → F: `c * 9/5 + 32`
   - F → C: `(f - 32) * 5/9`
4. Si `categoria === 'longitud' || 'peso'`:
   - `valorEnBase = valor * factor[origen]`
   - `resultado = valorEnBase / factor[destino]`
5. Retornar `resultado` (precisión completa, sin redondear)

**Factores exactos (FR-019)**:
- Longitud: `in=0.0254`, `ft=0.3048`, `yd=0.9144`, `mi=1609.344`
- Peso: `oz=28.349523125`, `lb=453.59237`, `t=1000000` (1000 kg exacto)

### `validarEntrada(entrada, categoria, unidadOrigen)`
**Regex de caracteres permitidos (Paso 3)**: `/^[-−]?[\d.,]+$/`
- Solo permite: dígitos (0-9), coma, punto, signo menos (ASCII "-" o Unicode "−").
- Cualquier otro carácter (letras, espacios, "e", "x", símbolos) → rechazo inmediato.

**Regex de estructura válida (Paso 4)**: `/^[-−]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/`
- Acepta: enteros ("10"), decimales con dígitos antes y después ("1.5", "1,5"), decimales que empiezan por separador (".5", ",5"), decimales que terminan en separador ("1.", "1,"), opcionalmente con signo menos ("-10", "−10").
- Rechaza: múltiples separadores, mezcla coma+punto, separadores consecutivos ("1..5", "1,,5", "1.2.3").

**Pasos (orden obligatorio)**:

| Paso | Verificación | Condición | Código | Mensaje |
|------|--------------|-----------|--------|---------|
| 1 | Trim | `entrada = entrada.trim()` | — | — |
| 2 | Vacío | `entrada === ''` | `VACIO` | "Ingrese un valor numérico" |
| 3 | Caracteres permitidos | `!/^[-−]?[\d.,]+$/.test(entrada)` | `NO_NUMERICO` | "El valor debe ser numérico" |
| 4 | Estructura válida | `!/^[-−]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(entrada)` | `FORMATO_INVALIDO` | "Formato no válido" |
| 5 | Normalizar + parsear | `normalizada = entrada.replace(',', '.').replace('−', '-')`<br>`valor = parseFloat(normalizada)` | `NO_NUMERICO` (fallback) | "El valor debe ser numérico" |
| 6 | Rango | `Math.abs(valor) > 1e15` | `VALOR_DEMASIADO_GRANDE` | "Valor demasiado grande" |
| 7 | Categoría | Longitud/Peso: `valor < 0`<br>Temp: `valor < CERO_ABSOLUTO[unidadOrigen]` | `NEGATIVO_NO_PERMITIDO` / `BAJO_CERO_ABSOLUTO` | "El valor no puede ser negativo" / "Valor bajo cero absoluto ({{limite}} {{unidad}})" |
| 8 | Éxito | — | — | `{ valido: true, valorParseado: valor, mensajeError: null }` |

**Paso 4 — Estructura válida** (regex de estructura, ya pasó paso 3 de caracteres):
- La regex `/^[-−]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/` valida estructura completa:
  - Entero: solo dígitos
  - Decimal: dígitos + (coma O punto) + dígitos opcionales
  - Decimal que empieza por separador: (coma O punto) + dígitos
  - Decimal que termina en separador: dígitos + (coma O punto)
- Rechaza automáticamente: múltiples separadores, mezcla coma+punto, separadores consecutivos

**Tabla de decisión**:

| Entrada | Paso | Código | Mensaje |
|---------|------|--------|---------|
| `""` | 2 | `VACIO` | "Ingrese un valor numérico" |
| `"abc"`, `"1abc"`, `"1 5"`, `"0x10"`, `"1e5"`, `"Infinity"` | 3 | `NO_NUMERICO` | "El valor debe ser numérico" |
| `"1.2.3"`, `"1..5"`, `"1,,5"`, `"1.234,56"`, `"1,234.56"` | 4 | `FORMATO_INVALIDO` | "Formato no válido" |
| `"10000000000000000"` | 6 | `VALOR_DEMASIADO_GRANDE` | "Valor demasiado grande" |
| `"-100"` (longitud/peso) | 7 | `NEGATIVO_NO_PERMITIDO` | "El valor no puede ser negativo" |
| `"-300"` °C | 7 | `BAJO_CERO_ABSOLUTO` | "Valor bajo cero absoluto (−273,15 °C)" |
| `".5"`, `",5"`, `"1."`, `"1,"`, `"1,5"`, `"1.5"` | — | — | **Válidas** |

**Clave de distinción**:
- **Caracteres inválidos** → "El valor debe ser numérico" (Paso 3: regex de caracteres falla — hay letras, espacios, e, x, símbolos)
- **Estructura inválida** → "Formato no válido" (Paso 4: regex de estructura falla — solo dígitos/separadores pero >1 separador, mezcla, o consecutivos)

**Resumen de mensajes en orden**:
1. "Ingrese un valor numérico" (vacío)
2. "El valor debe ser numérico" (caracteres inválidos)
3. "Formato no válido" (estructura inválida: "1.2.3", "1..5", "1.234,56", "1,234.56")
4. "Valor demasiado grande" (> 1e15)
5. "El valor no puede ser negativo" (longitud/peso < 0)
6. "Valor bajo cero absoluto ({{limite}} {{unidad}})" (temperatura < límite)

**Nota de decisión — Manejo de errores**:
- `convertir` y `getUnidadBase` lanzan `Error` ante entradas inválidas (categoría inexistente, unidad no pertenece a la categoría) — son **errores de programación** (bugs) y deben fallar rápido.
- `validarEntrada` devuelve `ValidacionResultado` con `valido: false` y mensaje — son **errores del usuario** (entrada esperada como inválida) y se manejan en UI.

**CERO_ABSOLUTO**: Única fuente, exportada desde `units.js`:
```javascript
export const CERO_ABSOLUTO = { C: -273.15, F: -459.67, K: 0 };
```

### `formatearResultado(valor)`
**Reglas**:
1. Redondear a 4 decimales: `redondeado = Math.round(valor * 10000) / 10000`
2. Convertir a string con punto decimal
3. Reemplazar `.` por `,`
4. Eliminar ceros finales después de la coma
5. Si termina en `,`, eliminar la coma
6. Reemplazar `-` por `−` (U+2212) si es negativo

**Ejemplos**:
| Entrada | Salida |
|---------|--------|
| 10 | "10" |
| 32.8084 | "32,8084" |
| 1.5 | "1,5" |
| 1.5000 | "1,5" |
| 0.123456 | "0,1235" |
| -273.15 | "−273,15" |

### `formatearCeroAbsoluto(unidad)`
| Unidad | Retorno |
|--------|---------|
| 'K' | "0 K" |
| 'C' | "−273,15 °C" |
| 'F' | "−459,67 °F" |

---

## Errores y Excepciones

| Método | Condición | Error |
|--------|-----------|-------|
| `convertir` | Categoría inválida | `Error: Categoría inválida: ${categoria}` |
| `convertir` | Unidad no pertenece a categoría | `Error: Unidad ${unidad} no válida para ${categoria}` |
| `validarEntrada` | Categoría inválida | `Error: Categoría inválida: ${categoria}` |
| `getUnidades` | Categoría inválida | `[]` (array vacío) |
| `getUnidadBase` | Categoría inválida | `Error: Categoría inválida: ${categoria}` |

---

## Testing Contract (para `tests/unit/`)

Cada método público debe tener tests que cubran:
- Casos válidos típicos
- Casos límite (cero, valores grandes, identidad)
- Casos de error esperados
- Factores exactos (FR-019) para `convertir`
- Formato coma decimal y signo menos U+2212 para `formatearResultado` y `formatearCeroAbsoluto`
- Parseo estricto: rechazo de "1abc", "1 5", "0x10", "Infinity", "1e5", espacios internos
- Valor absoluto máximo 1e15