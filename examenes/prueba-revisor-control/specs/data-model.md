# Data Model: Conversor de Unidades Web

**Feature**: Conversor de Unidades Web
**Date**: 2026-11-23
**Phase**: 1 (Design)

---

## Entidades

### 1. Categoria
Representa una categoría de conversión con sus reglas de validación y unidades disponibles.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | `'longitud' \| 'peso' \| 'temperatura'` | Identificador único |
| `nombre` | `string` | Nombre legible ("Longitud", "Peso", "Temperatura") |
| `unidadBase` | `string` | Símbolo de la unidad base (metro, gramo, kelvin) |
| `permiteNegativos` | `boolean` | `false` para longitud/peso, `true` para temperatura |
| `ceroAbsoluto` | `Record<Unidad, number>` | Límite inferior por unidad (solo temperatura) |

**Instancias**:
```javascript
const CATEGORIAS = {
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
```

---

### 2. Unidad
Representa una unidad de medida dentro de una categoría.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `simbolo` | `string` | Símbolo corto ('m', 'ft', 'kg', 'oz', 'C', 'F', 'K') |
| `simboloVisible` | `string` | Símbolo para mostrar en UI ('m', 'ft', 'kg', 'oz', '°C', '°F', 'K') |
| `nombre` | `string` | Nombre completo ('metro', 'pie', 'kilogramo', 'onza', 'grados Celsius') |
| `categoria` | `Categoria['id']` | Categoría a la que pertenece |
| `factorAUnidadBase` | `number \| null` | Factor de conversión a la unidad base (exacto para longitud/peso; `null` para temperatura) |
| `esUnidadBase` | `boolean` | `true` si es la unidad base de la categoría |

**Factores exactos (FR-019)**:
```javascript
const UNIDADES = {
  // Longitud (base: metro) — simboloVisible = simbolo
  mm: { simbolo: 'mm', simboloVisible: 'mm', nombre: 'milímetro', categoria: 'longitud', factorAUnidadBase: 0.001, esUnidadBase: false },
  cm: { simbolo: 'cm', simboloVisible: 'cm', nombre: 'centímetro', categoria: 'longitud', factorAUnidadBase: 0.01, esUnidadBase: false },
  m:  { simbolo: 'm',  simboloVisible: 'm',  nombre: 'metro',      categoria: 'longitud', factorAUnidadBase: 1,      esUnidadBase: true },
  km: { simbolo: 'km', simboloVisible: 'km', nombre: 'kilómetro',  categoria: 'longitud', factorAUnidadBase: 1000,   esUnidadBase: false },
  in: { simbolo: 'in', simboloVisible: 'in', nombre: 'pulgada',    categoria: 'longitud', factorAUnidadBase: 0.0254,       esUnidadBase: false }, // exacto
  ft: { simbolo: 'ft', simboloVisible: 'ft', nombre: 'pie',        categoria: 'longitud', factorAUnidadBase: 0.3048,       esUnidadBase: false }, // exacto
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
```

**Fórmulas de temperatura** (conversión a/desde Kelvin):
```javascript
const FORMULAS_TEMPERATURA = {
  'K->C': (k) => k - 273.15,
  'C->K': (c) => c + 273.15,
  'K->F': (k) => (k - 273.15) * 9/5 + 32,
  'F->K': (f) => (f - 32) * 5/9 + 273.15,
  'C->F': (c) => c * 9/5 + 32,
  'F->C': (f) => (f - 32) * 5/9
};
```

**Cero absoluto** (única fuente, exportada desde units.js):
```javascript
const CERO_ABSOLUTO = {
  C: -273.15,
  F: -459.67,
  K: 0
};
```

---

### 3. Conversión
Representa una operación de conversión realizada por el usuario.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `categoria` | `Categoria['id']` | Categoría de la conversión |
| `unidadOrigen` | `Unidad['simbolo']` | Unidad de origen |
| `unidadDestino` | `Unidad['simbolo']` | Unidad de destino |
| `valorEntrada` | `number` | Valor numérico validado y parseado |
| `valorResultado` | `number` | Resultado de la conversión (precisión completa, sin redondeo interno) |

**Reglas**:
- `unidadOrigen` y `unidadDestino` deben pertenecer a la misma `categoria`
- `valorEntrada` ya validado (ver `ValidacionResultado`)
- `valorResultado` se formatea para mostrar con `formatearResultado()` (coma decimal, máx 4 decimales, sin ceros finales)

---

### 4. ValidacionResultado
Resultado de validar y parsear la entrada del usuario.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `valido` | `boolean` | `true` si la entrada es válida y se puede convertir |
| `valorParseado` | `number \| null` | Valor numérico si `valido=true`, `null` si no |
| `mensajeError` | `string \| null` | Mensaje de error legible si `valido=false`, `null` si no |

**Mensajes de error estandarizados**:
| Código | Mensaje | Cuándo |
|--------|---------|--------|
| `VACIO` | "Ingrese un valor numérico" | Input vacío o solo espacios |
| `NO_NUMERICO` | "El valor debe ser numérico" | Contiene letras, símbolos inválidos |
| `FORMATO_INVALIDO` | "Formato no válido" | Múltiples separadores o mezcla coma/punto |
| `NEGATIVO_NO_PERMITIDO` | "El valor no puede ser negativo" | Longitud/peso con valor < 0 |
| `BAJO_CERO_ABSOLUTO` | "Valor bajo cero absoluto ({{limite}} {{unidad}})" | Temperatura < límite de la unidad |
| `VALOR_DEMASIADO_GRANDE` | "Valor demasiado grande" | Valor absoluto > 1e15 |

---

## Reglas de Validación (derivadas de FR-003, FR-008, FR-009, FR-010)

### Parseo de entrada decimal (estricto con expresión regular)

**Regex de caracteres permitidos (Paso 3)**: `/^[-−]?[\d.,]+$/`
- Solo permite: dígitos (0-9), coma, punto, signo menos (ASCII "-" o Unicode "−").
- Cualquier otro carácter (letras, espacios, "e", "x", símbolos) → rechazo inmediato.

**Regex de estructura válida (Paso 4)**: `/^[-−]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/`
- Acepta: enteros ("10"), decimales con dígitos antes y después ("1.5", "1,5"), decimales que empiezan por separador (".5", ",5"), decimales que terminan en separador ("1.", "1,"), opcionalmente con signo menos ("-10", "−10").
- Rechaza: múltiples separadores, mezcla coma+punto, separadores consecutivos ("1..5", "1,,5", "1.2.3").

### Algoritmo de validación (orden obligatorio)

**Nota**: El UI mantiene un flag `inputTouched` (boolean). Inicialmente `false`. Se pone `true` en evento `input` (primer carácter). El error "Ingrese un valor numérico" solo se muestra si `inputTouched === true` y el campo está vacío. Con `inputTouched === false` y campo vacío → estado inicial (sin error, solo texto de ayuda). `onUnidadChange` y `onCategoriaChange` no muestran error si `inputTouched === false`.

**Nota**: La función `validarEntrada` (núcleo puro) **siempre** devuelve error para entrada vacía (`{ valido: false, codigo: 'VACIO', mensajeError: 'Ingrese un valor numérico' }`). Es la capa de interfaz quien decide si muestra ese error según `inputTouched`.

| Paso | Verificación | Condición | Código error | Mensaje |
|------|--------------|-----------|--------------|---------|
| 1 | Trim whitespace | `entrada = entrada.trim()` | — | — |
| 2 | Vacío | `entrada === ''` | `VACIO` | "Ingrese un valor numérico" |
| 3 | Caracteres permitidos (regex) | `!/^[-−]?[\d.,]+$/.test(entrada)` | `NO_NUMERICO` | "El valor debe ser numérico" |
| 4 | Estructura válida (regex) | `!/^[-−]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(entrada)` | `FORMATO_INVALIDO` | "Formato no válido" |
| 5 | Parseo y normalización | `normalizada = entrada.replace(',', '.').replace('−', '-')`<br>`valor = parseFloat(normalizada)` | `NO_NUMERICO` (fallback) | "El valor debe ser numérico" |
| 6 | Rango absoluto | `Math.abs(valor) > 1e15` | `VALOR_DEMASIADO_GRANDE` | "Valor demasiado grande" |
| 7 | Reglas por categoría | Longitud/Peso: `valor < 0`<br>Temperatura: `valor < CERO_ABSOLUTO[unidadOrigen]` | `NEGATIVO_NO_PERMITIDO` / `BAJO_CERO_ABSOLUTO` | "El valor no puede ser negativo" / "Valor bajo cero absoluto ({{limite}} {{unidad}})" |
| 8 | Éxito | — | — | `{ valido: true, valorParseado: valor, mensajeError: null }` |

**Paso 2 — Vacío**: La función `validarEntrada` siempre devuelve error para `''`. La UI muestra ese error solo si `inputTouched === true`; si `inputTouched === false` → estado inicial (sin error).

**Paso 4 — Estructura válida** (regex de estructura, ya pasó paso 3 de caracteres):
- La regex `/^[-−]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/` valida estructura completa:
  - Entero: solo dígitos
  - Decimal: dígitos + (coma O punto) + dígitos opcionales
  - Decimal que empieza por separador: (coma O punto) + dígitos
  - Decimal que termina en separador: dígitos + (coma O punto)
- Rechaza automáticamente: múltiples separadores, mezcla coma+punto, separadores consecutivos

### Tabla de decisión rápida

| Entrada | Paso que falla | Código | Mensaje |
|---------|----------------|--------|---------|
| `""` (tras foco) | 2 | `VACIO` | "Ingrese un valor numérico" |
| `"abc"`, `"1abc"`, `"1 5"`, `"0x10"`, `"1e5"`, `"Infinity"` | 3 | `NO_NUMERICO` | "El valor debe ser numérico" |
| `"1.2.3"`, `"1..5"`, `"1,,5"`, `"1.234,56"`, `"1,234.56"` | 4 | `FORMATO_INVALIDO` | "Formato no válido" |
| `"10000000000000000"` | 6 | `VALOR_DEMASIADO_GRANDE` | "Valor demasiado grande" |
| `"-100"` (longitud/peso) | 7 | `NEGATIVO_NO_PERMITIDO` | "El valor no puede ser negativo" |
| `"-300"` °C | 7 | `BAJO_CERO_ABSOLUTO` | "Valor bajo cero absoluto (−273,15 °C)" |
| `".5"`, `",5"`, `"1."`, `"1,"`, `"1,5"`, `"1.5"` | — | — | **Válidas** (parsean 0.5, 0.5, 1, 1, 1.5, 1.5) |

**Nota**: No se admiten separadores de miles. "1,234" se interpreta como 1,234 (decimal), no como 1234. El texto de ayuda bajo el campo indica: "Usa coma o punto para los decimales, sin separador de miles."

**Signo menos**: La salida usa U+2212 (−); la entrada acepta "-" (U+002D) y "−" (U+2212).

**Sin redondeo interno**: Los cálculos mantienen precisión completa; el redondeo solo ocurre al formatear para mostrar (`formatearResultado()`).

**valorEntrada** (en entidad Conversión): es el valor parseado **sin redondear**. El redondeo a 4 decimales ocurre exclusivamente en `formatearResultado()` al mostrar.

**Orden de mensajes de error** (prioridad):
1. Vacío (tras interacción): "Ingrese un valor numérico"
2. Caracteres inválidos (letras, espacios, e, x, etc.): "El valor debe ser numérico"
3. Estructura inválida (múltiples separadores, mezcla coma/punto, consecutivos como "1.2.3"): "Formato no válido"
4. Valor demasiado grande (> 1e15): "Valor demasiado grande"
5. Negativo (longitud/peso): "El valor no puede ser negativo"
6. Bajo cero absoluto (temperatura): "Valor bajo cero absoluto ({{limite}} {{unidad}})"

---

## Mapeo Requisitos → Entidades → Tests

| Requisito | Entidad/Regla | Test Unitario | Test E2E |
|-----------|---------------|---------------|----------|
| FR-001, FR-002 | `Categoria`, `Unidad` | `units.test.js` | `conversion-longitud.spec.js`, `conversion-peso.spec.js`, `conversion-temperatura.spec.js` |
| FR-003, FR-010, SC-011 | `ValidacionResultado` parseo | `validate-all.test.js` | `validation.spec.js` |
| FR-004 | `Conversión` auto-cálculo | `convert-longitud.test.js`, `convert-peso.test.js`, `convert-temperatura.test.js` | `conversion-longitud.spec.js`, `conversion-peso.spec.js`, `conversion-temperatura.spec.js` |
| FR-005, FR-006, FR-007, FR-019, SC-009 | `Unidad` factores/fórmulas | `convert-longitud.test.js`, `convert-peso.test.js`, `convert-temperatura.test.js`, `units.test.js` | `conversion-longitud.spec.js`, `conversion-peso.spec.js`, `conversion-temperatura.spec.js` |
| FR-008, SC-012 | `ValidacionResultado` negativos | `validate-all.test.js` | `validation.spec.js` |
| FR-009, SC-012 | `ValidacionResultado` cero absoluto | `validate-all.test.js` | `validation.spec.js` |
| FR-011, SC-010 | `formatearResultado()` | `format.test.js` | `conversion-longitud.spec.js`, `conversion-peso.spec.js`, `conversion-temperatura.spec.js` |
| FR-012, SC-004 | Performance <100ms | (benchmark) | `conversion-longitud.spec.js`, `conversion-peso.spec.js`, `conversion-temperatura.spec.js` |
| FR-013, SC-005 | CSS mobile-first | (visual) | `visual.spec.js` |
| FR-014 | Navegadores objetivo | (CI matrix) | `visual.spec.js` |
| FR-015, SC-006, SC-007, SC-008 | ARIA, semántica, foco | (axe) | `accessibility.spec.js` |
| FR-016 | `swap.js` lógica | `swap.test.js` | `swap.spec.js` |
| FR-017, FR-018 | Sin storage, static files | (audit) | `conversion-longitud.spec.js`, `conversion-peso.spec.js`, `conversion-temperatura.spec.js` |

---

## State Transitions (UI)

```
INICIAL (vacío)
  │
  ├─► Usuario selecciona categoría → Selectores actualizados (getUnidades)
  │
  ├─► Usuario ingresa valor
  │     ├─► Válido → Conversión calculada → RESULTADO
  │     └─► Inválido → ERROR mostrado → INICIAL (con error)
  │
  ├─► Usuario cambia unidad origen/destino → Recalcula → RESULTADO
  │
  ├─► Usuario cambia categoría → Selectores actualizados, valor se revalida → RESULTADO o ERROR
  │
  └─► Usuario pulsa intercambio → Origen↔Destino, recalcula → RESULTADO
```

---

## Fixtures de Prueba (`tests/fixtures/conversions.json`)

Casos conocidos con factores exactos para validación automática (SC-009):

```json
{
  "longitud": [
    { "from": "m", "to": "ft", "input": 1, "expected": 3.280839895013123 },
    { "from": "ft", "to": "m", "input": 1, "expected": 0.3048 },
    { "from": "in", "to": "cm", "input": 1, "expected": 2.54 },
    { "from": "mi", "to": "km", "input": 1, "expected": 1.609344 },
    { "from": "km", "to": "mi", "input": 1, "expected": 0.621371192237334 },
    { "from": "yd", "to": "m", "input": 1, "expected": 0.9144 },
    { "from": "m", "to": "ft", "input": 0.3333333333333333, "expected": 1.0936132983377077 },
    { "from": "m", "to": "ft", "input": 10000000000, "expected": 32808398950.13123 }
  ],
  "peso": [
    { "from": "kg", "to": "lb", "input": 1, "expected": 2.2046226218487757 },
    { "from": "lb", "to": "kg", "input": 1, "expected": 0.45359237 },
    { "from": "oz", "to": "g", "input": 1, "expected": 28.349523125 },
    { "from": "g", "to": "oz", "input": 1, "expected": 0.03527396194958041 },
    { "from": "t", "to": "kg", "input": 1, "expected": 1000 }
  ],
  "temperatura": [
    { "from": "C", "to": "F", "input": 0, "expected": 32 },
    { "from": "F", "to": "C", "input": 32, "expected": 0 },
    { "from": "C", "to": "K", "input": 0, "expected": 273.15 },
    { "from": "K", "to": "C", "input": 273.15, "expected": 0 },
    { "from": "F", "to": "K", "input": -459.67, "expected": 0 },
    { "from": "K", "to": "F", "input": 0, "expected": -459.67 }
  ]
}
```