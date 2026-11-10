# API Pública de Menú — Restaurante Xeiva

Documentación técnica y especificación de integración para el endpoint público de la carta del **Restaurante Xeiva** (`GET /api/menu`). Diseñado para alimentar aplicaciones web externas (Astro, Next.js, sitios de marketing, códigos QR interactivos) y clientes móviles con soporte de caché de alto rendimiento y revalidación condicional HTTP.

---

## 1. Resumen del Endpoint

| Atributo | Detalle |
| :--- | :--- |
| **Ruta** | `/api/menu` |
| **Métodos permitidos** | `GET`, `OPTIONS`, `HEAD` |
| **Autenticación** | Ninguna (Público / Open Access) |
| **Formato de datos** | JSON (`application/json; charset=utf-8`) |
| **Estrategia de Caché** | Cache-Control CDN/Edge (`s-maxage=60, stale-while-revalidate=300`) + ETag (`If-None-Match`) |
| **CORS** | Habilitado universalmente (`Access-Control-Allow-Origin: *`) |
| **Moneda** | Pesos Colombianos ($ COP) representados numéricamente sin centavos |

El endpoint devuelve la carta activa completa estructurada en un solo árbol JSON: versión del menú, categorías activas ordenadas, platos activos y sus respectivas variantes activas.

---

## 2. Arquitectura y Flujo de Vida de los Datos

El sistema garantiza que la carta pública permanezca en caché perimetral (CDN/Edge) mientras no cambie, e invalide instantáneamente dicho caché cuando el administrador modifica precios o disponibilidad.

```mermaid
flowchart LR
    subgraph Admin["Panel de Administración (/admin/menu)"]
        A1["Admin edita plato, precio o activa/desactiva"] -->|Mutación SQL| A2["PostgreSQL Triggers<br/>tg_bump_menu_version()"]
    end

    subgraph DB["PostgreSQL / Supabase"]
        A2 -->|Actualiza timestamp| D1[("restaurant_settings<br/>menu_version = now()")]
        D2["menu_items<br/>menu_categories<br/>menu_item_variants"]
    end

    subgraph Backend["Next.js Route Handler (/api/menu)"]
        D1 & D2 -->|RPC get_menu_snapshot()| R1["getPublicMenuSnapshot()"]
        R1 --> R2{"Evaluar If-None-Match vs ETag W/version"}
        R2 -->|Coincide| R3["HTTP 304 Not Modified<br/>(0 bytes body)"]
        R2 -->|Difiere / Primera vez| R4["HTTP 200 OK<br/>ETag + Cache-Control + CORS"]
    end

    subgraph Client["App Externa (Astro / Next.js / Web)"]
        C1["Fetch / Revalidación periódica"] -->|GET /api/menu<br/>If-None-Match: W/version| Backend
        R3 -.->|Usa datos locales| C2["Renderizado de Carta ($ COP)"]
        R4 -->|Actualiza estado| C2
    end

    classDef admin fill:#fef3c7,stroke:#d97706,stroke-width:2px,color:#78350f;
    classDef db fill:#e0e7ff,stroke:#4338ca,stroke-width:2px,color:#1e1b4b;
    classDef next fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#14532d;
    classDef client fill:#f3e8ff,stroke:#9333ea,stroke-width:2px,color:#581c87;

    class A1,A2 admin;
    class D1,D2 db;
    class R1,R2,R3,R4 next;
    class C1,C2 client;
```

### Ciclo de Invocación e Invalidación
1. **Actualización en Base de Datos**: Cualquier cambio (`INSERT`, `UPDATE`, `DELETE`) en las tablas `menu_categories`, `menu_items` o `menu_item_variants` dispara la función PostgreSQL `tg_bump_menu_version()`, la cual actualiza `restaurant_settings.menu_version = now()`.
2. **Construcción del Snapshot**: La llamada interna a `get_menu_snapshot()` consulta las categorías, platos y variantes con `is_active = true` y compone el payload JSON en una única consulta optimizada de PostgreSQL, acompañada por la versión actual.
3. **Generación de ETag**: El Route Handler computa `ETag: W/"<version>"`.
4. **Respuesta Condicional (304)**: Si el cliente envía la cabecera `If-None-Match` con el mismo hash/versión, el servidor responde inmediatamente con `304 Not Modified` sin transferir el cuerpo de respuesta, ahorrando ancho de banda y tiempo de procesamiento.

---

## 3. Especificación de Cabeceras HTTP

### 3.1 Solicitud (Request Headers)

| Cabecera | Requerido | Descripción | Ejemplo |
| :--- | :--- | :--- | :--- |
| `Accept` | Opcional | Formato preferido del cliente. | `application/json` |
| `If-None-Match` | Recomendado | ETag de la última versión cacheada por el cliente. Si coincide con el menú actual, el servidor responde con 304. | `W/"2026-11-09T20:45:00.000Z"` |

### 3.2 Respuesta (Response Headers)

| Cabecera | Valor | Propósito |
| :--- | :--- | :--- |
| `Access-Control-Allow-Origin` | `*` | Permite el consumo desde cualquier origen web (Cross-Origin Resource Sharing). |
| `Access-Control-Allow-Methods`| `GET, OPTIONS, HEAD` | Métodos HTTP permitidos en el endpoint. |
| `Access-Control-Allow-Headers`| `Content-Type, If-None-Match` | Cabeceras autorizadas para peticiones cross-origin. |
| `Cache-Control` | `public, s-maxage=60, stale-while-revalidate=300` | El proxy/CDN almacena la respuesta durante 60 segundos; tras expirar, sirve contenido stale durante 300 segundos adicionales mientras revalida en background. |
| `ETag` | `W/"<version>"` | Identificador único de la versión actual del menú (Weak ETag). |
| `Content-Type` | `application/json; charset=utf-8` | Tipo de contenido retornado en respuestas 200 y 500. |

### 3.3 Códigos de Respuesta HTTP

- **`200 OK`**: Solicitud exitosa. Retorna el objeto `MenuResponse` completo.
- **`204 No Content`**: Respuesta preflight a solicitudes `OPTIONS` CORS (con cabecera `Access-Control-Max-Age: 86400`).
- **`304 Not Modified`**: La versión en poder del cliente (`If-None-Match`) es idéntica a la versión del servidor. Sin cuerpo de respuesta.
- **`500 Internal Server Error`**: Falla inesperada de conexión con la base de datos. Retorna `{ "error": "Error al obtener la carta" }` conservando cabeceras CORS.

---

## 4. Contrato JSON y Diccionario de Datos

### 4.1 Ejemplo de Respuesta Exitosa (`200 OK`)

```json
{
  "version": "2026-11-09T20:45:12.348Z",
  "categories": [
    {
      "id": "e4a7b578-83f0-4643-b9dc-0123456789ab",
      "name": "Entradas",
      "sort_order": 1
    },
    {
      "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
      "name": "Bebidas",
      "sort_order": 2
    }
  ],
  "items": [
    {
      "id": "f5b8c689-9401-4754-caed-1234567890bc",
      "category_id": "e4a7b578-83f0-4643-b9dc-0123456789ab",
      "name": "Empanadas de Pipián (x3)",
      "description": "Tradicionales empanadas de pipián de Popayán acompañadas de ají de maní de la casa.",
      "base_price": 12000,
      "sort_order": 1,
      "variants": []
    },
    {
      "id": "7c23a54d-16a7-4c07-96a1-a67b9d7e3e21",
      "category_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
      "name": "Café Especial de Origen",
      "description": "Café caucano preparado en filtrado o espresso.",
      "base_price": 5000,
      "sort_order": 1,
      "variants": [
        {
          "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
          "name": "Taza Pequeña (6 oz)",
          "price": 5000
        },
        {
          "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
          "name": "Taza Grande (10 oz)",
          "price": 8000
        }
      ]
    }
  ]
}
```

### 4.2 Diccionario de Campos

#### Objeto Raíz (`MenuResponse`)

| Campo | Tipo | Nullable | Descripción |
| :--- | :--- | :--- | :--- |
| `version` | `string` | No | Timestamp ISO o hash único de la versión del menú en base de datos. Sirve de base para el ETag. |
| `categories` | `MenuCategory[]` | No | Lista de categorías activas, ordenadas según `sort_order` ascendente y luego por nombre. |
| `items` | `MenuItem[]` | No | Lista de platos activos, ordenados según `sort_order` ascendente y luego por nombre. |

#### Objeto Categoría (`MenuCategory`)

| Campo | Tipo | Nullable | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `string` (UUID) | No | Identificador único de la categoría. |
| `name` | `string` | No | Nombre visible de la categoría (ej: "Entradas", "Fuertes", "Bebidas"). |
| `sort_order` | `number` | No | Posición ordinal para visualización en el menú. |

#### Objeto Plato (`MenuItem`)

| Campo | Tipo | Nullable | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `string` (UUID) | No | Identificador único del plato. |
| `category_id` | `string` (UUID) | Sí | Referencia a la categoría a la que pertenece. Puede ser `null` si el plato no está categorizado. |
| `name` | `string` | No | Nombre del plato o bebida. |
| `description`| `string` | Sí | Descripción corta de ingredientes, preparación o notas de alérgenos. |
| `base_price` | `number` | No | Precio base en pesos colombianos ($ COP) para la porción estándar. |
| `sort_order` | `number` | No | Posición ordinal para visualización dentro de su categoría. |
| `variants` | `MenuVariant[]` | No | Array de variantes activas disponibles para este plato. Si no tiene variantes, retorna un arreglo vacío `[]`. |

#### Objeto Variante (`MenuVariant`)

| Campo | Tipo | Nullable | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `string` (UUID) | No | Identificador único de la variante. |
| `name` | `string` | No | Nombre de la variante (ej: "Porción Grande", "Doble Queso", "Copa"). |
| `price` | `number` | No | Precio final en pesos colombianos ($ COP) al seleccionar esta variante (reemplaza al `base_price`). |

> [!NOTE]
> **Regla de Negocio sobre Variantes**: En Restaurante Xeiva, la porción estándar **no** es una variante; se define en `base_price`. El array `variants` contiene alternativas que reemplazan el precio base cuando el comensal las elige. Si `variants` está vacío, el ítem se ofrece únicamente a su `base_price`.

---

## 5. Tipos TypeScript Exportables

Puedes copiar estas definiciones directamente en el proyecto cliente (Astro, Next.js, Vite o React Native):

```typescript
/**
 * Definiciones de tipos para el consumo del endpoint público /api/menu
 */

export interface MenuVariant {
  /** Identificador único UUID de la variante */
  id: string;
  /** Nombre descriptivo de la variante (ej: "Media Jarra", "Doble carne") */
  name: string;
  /** Precio en pesos colombianos ($ COP) correspondiente a esta variante */
  price: number;
}

export interface MenuItem {
  /** Identificador único UUID del plato */
  id: string;
  /** ID de la categoría a la que pertenece, o null si está huérfano */
  category_id: string | null;
  /** Nombre del plato o bebida */
  name: string;
  /** Descripción o notas de ingredientes */
  description: string | null;
  /** Precio estándar en pesos colombianos ($ COP) */
  base_price: number;
  /** Orden visual dentro de la categoría */
  sort_order: number;
  /** Lista de variantes activas. Vacío si solo tiene porción estándar */
  variants: MenuVariant[];
}

export interface MenuCategory {
  /** Identificador único UUID de la categoría */
  id: string;
  /** Nombre de la categoría (ej: "Entradas", "Platos Fuertes", "Bebidas") */
  name: string;
  /** Orden visual de la categoría */
  sort_order: number;
}

export interface MenuResponse {
  /** Hash o timestamp ISO de la versión del menú */
  version: string;
  /** Categorías activas ordenadas */
  categories: MenuCategory[];
  /** Platos y variantes activos */
  items: MenuItem[];
}

export interface MenuErrorResponse {
  error: string;
}
```

---

## 6. Guía de Integración Práctica

### 6.1 Astro: Componente de Página (`src/pages/menu.astro`)

Astro realiza el fetch en el frontmatter (tiempo de compilación para SSG o bajo demanda para SSR). Agrupa los platos por categoría y formatea la moneda en pesos colombianos ($ COP):

```astro
---
// src/pages/menu.astro
import type { MenuResponse, MenuItem, MenuCategory } from "../types/menu";

const API_URL = import.meta.env.PUBLIC_XEIVA_API_URL || "https://tu-restaurante.com";

let menuData: MenuResponse | null = null;
let errorMessage: string | null = null;

try {
  const response = await fetch(`${API_URL}/api/menu`, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Error HTTP: ${response.status} ${response.statusText}`);
  }

  menuData = (await response.json()) as MenuResponse;
} catch (err) {
  console.error("Fallo al consultar la carta pública:", err);
  errorMessage = "No pudimos cargar la carta en este momento. Por favor, intenta nuevamente más tarde.";
}

// Formateador de moneda oficial para Pesos Colombianos
const copFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

function formatPrice(amount: number): string {
  return copFormatter.format(amount);
}

// Agrupación de ítems por categoría
const categoriesWithItems = menuData
  ? menuData.categories
      .map((cat) => ({
        ...cat,
        items: menuData!.items.filter((item) => item.category_id === cat.id),
      }))
      .filter((cat) => cat.items.length > 0)
  : [];

// Platos sin categoría asignada (si hubiese)
const uncategorizedItems = menuData
  ? menuData.items.filter((item) => !item.category_id)
  : [];
---

<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Nuestra Carta | Restaurante Xeiva</title>
  </head>
  <body class="bg-amber-50/30 text-stone-900 font-sans min-h-screen">
    <main class="max-w-4xl mx-auto px-4 py-12">
      <!-- Encabezado -->
      <header class="text-center mb-12">
        <span class="text-xs uppercase tracking-widest text-amber-800 font-semibold">Gastronomía y Tradición</span>
        <h1 class="text-4xl md:text-5xl font-serif font-bold text-stone-900 mt-2">Carta de Platos</h1>
        <div class="w-16 h-1 bg-amber-600 mx-auto mt-4 rounded-full"></div>
      </header>

      {errorMessage && (
        <div class="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-800" role="alert">
          <p class="font-medium">{errorMessage}</p>
        </div>
      )}

      {menuData && (
        <div class="space-y-16">
          {categoriesWithItems.map((category) => (
            <section id={category.id} class="scroll-mt-8">
              <h2 class="text-2xl font-serif font-bold text-stone-800 border-b border-amber-200/80 pb-3 mb-6 flex items-center justify-between">
                <span>{category.name}</span>
                <span class="text-xs font-sans font-normal text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full">
                  {category.items.length} {category.items.length === 1 ? "plato" : "platos"}
                </span>
              </h2>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                {category.items.map((item) => (
                  <article class="bg-white p-5 rounded-2xl shadow-sm border border-stone-200/70 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                      <div class="flex items-start justify-between gap-4">
                        <h3 class="font-bold text-lg text-stone-900 leading-snug">{item.name}</h3>
                        <span class="text-amber-900 font-extrabold text-base whitespace-nowrap">
                          {formatPrice(item.base_price)}
                        </span>
                      </div>
                      {item.description && (
                        <p class="text-sm text-stone-600 mt-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>

                    {/* Variantes si existen */}
                    {item.variants && item.variants.length > 0 && (
                      <div class="mt-4 pt-3 border-t border-stone-100">
                        <p class="text-xs font-semibold text-stone-600 uppercase tracking-wider mb-2">Opciones / Variantes:</p>
                        <ul class="space-y-1.5">
                          {item.variants.map((variant) => (
                            <li class="flex justify-between items-center text-xs text-stone-800 bg-stone-50 px-2.5 py-1.5 rounded-lg border border-stone-100">
                              <span>{variant.name}</span>
                              <span class="font-bold text-amber-900">{formatPrice(variant.price)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          ))}

          {uncategorizedItems.length > 0 && (
            <section class="mt-12">
              <h2 class="text-2xl font-serif font-bold text-stone-800 border-b border-amber-200/80 pb-3 mb-6">
                Otras Especialidades
              </h2>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                {uncategorizedItems.map((item) => (
                  <article class="bg-white p-5 rounded-2xl shadow-sm border border-stone-200/70 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-4">
                        <h3 class="font-bold text-lg text-stone-900">{item.name}</h3>
                        <span class="text-amber-900 font-extrabold text-base">
                          {formatPrice(item.base_price)}
                        </span>
                      </div>
                      {item.description && (
                        <p class="text-sm text-stone-600 mt-2">{item.description}</p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  </body>
</html>
```

---

### 6.2 Next.js (App Router): React Server Component (`app/menu/page.tsx`)

Next.js App Router aprovecha `fetch` con caché y revalidación granular basada en tiempo (`revalidate: 60`), renderizado en streaming con `<Suspense>` y formateo estricto:

```tsx
// app/menu/page.tsx
import { Suspense } from "react";
import type { Metadata } from "next";
import type { MenuResponse, MenuItem } from "@/types/menu";

export const metadata: Metadata = {
  title: "Carta y Menú | Restaurante Xeiva",
  description: "Conoce nuestra carta gastronómica con ingredientes autóctonos de la región.",
};

const API_BASE_URL = process.env.XEIVA_API_URL || "https://tu-restaurante.com";

const formatCOP = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

async function getMenu(): Promise<MenuResponse> {
  const res = await fetch(`${API_BASE_URL}/api/menu`, {
    // Revalidación periódica cada 60 segundos con Next.js Data Cache
    next: { revalidate: 60, tags: ["menu"] },
    headers: {
      Accept: "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`Error ${res.status} al obtener la carta`);
  }

  return res.json();
}

async function MenuList() {
  const menu = await getMenu();

  const categories = menu.categories.map((cat) => ({
    ...cat,
    items: menu.items.filter((item) => item.category_id === cat.id),
  })).filter((cat) => cat.items.length > 0);

  return (
    <div className="space-y-12">
      {categories.map((category) => (
        <section key={category.id} aria-labelledby={`heading-${category.id}`}>
          <h2
            id={`heading-${category.id}`}
            className="text-2xl font-serif font-bold text-stone-900 border-b border-stone-200 pb-2 mb-6"
          >
            {category.name}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {category.items.map((item) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function MenuItemCard({ item }: { item: MenuItem }) {
  return (
    <article className="p-4 bg-white rounded-xl border border-stone-200/80 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-baseline gap-2">
          <h3 className="font-semibold text-stone-900 text-lg">{item.name}</h3>
          <span className="font-bold text-amber-800 text-base">
            {formatCOP.format(item.base_price)}
          </span>
        </div>
        {item.description && (
          <p className="text-sm text-stone-600 mt-1 leading-snug">{item.description}</p>
        )}
      </div>

      {item.variants.length > 0 && (
        <div className="mt-3 pt-2 border-t border-stone-100">
          <span className="text-xs font-semibold text-stone-500 block mb-1">Variantes:</span>
          <div className="flex flex-wrap gap-2">
            {item.variants.map((v) => (
              <span
                key={v.id}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-stone-50 border border-stone-200 text-xs text-stone-700"
              >
                <span>{v.name}</span>
                <span className="font-bold text-stone-900">{formatCOP.format(v.price)}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

function MenuSkeleton() {
  return (
    <div className="space-y-10 animate-pulse">
      {[1, 2].map((group) => (
        <div key={group} className="space-y-4">
          <div className="h-8 w-48 bg-stone-200 rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-stone-100 rounded-xl border border-stone-200"></div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function MenuPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-serif font-bold text-stone-900">Nuestra Carta</h1>
        <p className="text-stone-600 mt-2">Platos frescos preparados con ingredientes locales</p>
      </div>

      <Suspense fallback={<MenuSkeleton />}>
        <MenuList />
      </Suspense>
    </main>
  );
}
```

---

### 6.3 cURL: Ejemplos de Consumo en Terminal

#### 1. Consulta estándar (HTTP 200)

```bash
curl -i -X GET "https://tu-restaurante.com/api/menu" \
  -H "Accept: application/json"
```

*Respuesta esperada:*
```http
HTTP/1.1 200 OK
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, OPTIONS, HEAD
Access-Control-Allow-Headers: Content-Type, If-None-Match
Cache-Control: public, s-maxage=60, stale-while-revalidate=300
ETag: W/"2026-11-09T20:45:12.348Z"
Content-Type: application/json; charset=utf-8

{
  "version": "2026-11-09T20:45:12.348Z",
  "categories": [...],
  "items": [...]
}
```

#### 2. Consulta condicional con ETag coincidente (HTTP 304 Not Modified)

```bash
curl -i -X GET "https://tu-restaurante.com/api/menu" \
  -H "If-None-Match: W/\"2026-11-09T20:45:12.348Z\""
```

*Respuesta esperada (sin cuerpo, ahorro total de payload):*
```http
HTTP/1.1 304 Not Modified
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, OPTIONS, HEAD
Access-Control-Allow-Headers: Content-Type, If-None-Match
Cache-Control: public, s-maxage=60, stale-while-revalidate=300
ETag: W/"2026-11-09T20:45:12.348Z"
```

#### 3. Preflight OPTIONS (Validación de CORS)

```bash
curl -i -X OPTIONS "https://tu-restaurante.com/api/menu" \
  -H "Origin: https://otra-app-cliente.com" \
  -H "Access-Control-Request-Method: GET"
```

*Respuesta esperada:*
```http
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, OPTIONS, HEAD
Access-Control-Allow-Headers: Content-Type, If-None-Match
Access-Control-Max-Age: 86400
```

---

### 6.4 Fetch / JavaScript Vanilla

Función reutilizable en cualquier navegador o script Node.js con soporte nativo de `ETag` almacenado en memoria o `localStorage`:

```javascript
/**
 * Cliente simple con soporte de caché ETag en navegador
 */
class XeivaMenuClient {
  constructor(baseUrl = "") {
    this.baseUrl = baseUrl;
    this.storageKey = "xeiva_menu_cache";
  }

  async fetchMenu() {
    const cached = this.getLocalCache();
    const headers = { Accept: "application/json" };

    if (cached?.etag) {
      headers["If-None-Match"] = cached.etag;
    }

    const response = await fetch(`${this.baseUrl}/api/menu`, {
      method: "GET",
      headers,
    });

    // Si no cambió, devolvemos la versión local guardada
    if (response.status === 304 && cached?.data) {
      console.info("⚡ [XeivaMenu] Menú sin cambios (HTTP 304). Usando caché local.");
      return cached.data;
    }

    if (!response.ok) {
      throw new Error(`Error en API de menú: ${response.statusText}`);
    }

    const data = await response.json();
    const etag = response.headers.get("ETag");

    // Persistir para próximas consultas condicionales
    if (etag) {
      this.saveLocalCache({ etag, data });
    }

    return data;
  }

  getLocalCache() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  saveLocalCache(entry) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(entry));
    } catch (e) {
      console.warn("No se pudo escribir el caché del menú en localStorage", e);
    }
  }
}

// Uso práctico:
// const client = new XeivaMenuClient("https://tu-restaurante.com");
// const menu = await client.fetchMenu();
// console.log(`Menú cargado: ${menu.items.length} platos en versión ${menu.version}`);
```

---

## 7. Buenas Prácticas y Rendimiento

1. **Aprovechar el ETag**: Siempre que la aplicación cliente cuente con persistencia (localStorage, IndexedDB o Data Cache en Next.js), envía la cabecera `If-None-Match: <etag_guardado>`. Esto reduce la latencia a menos de 50ms y elimina el consumo innecesario de datos móviles para los comensales.
2. **Caché en CDN**: La cabecera `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` permite que proxies perimetrales (como Cloudflare o Vercel Edge) absorban picos de tráfico (por ejemplo, cientos de personas escaneando un código QR simultáneamente en un evento o salón de comida).
3. **Formateo de Precios en COP**: Dado que la moneda colombiana no utiliza centavos en facturación diaria, siempre configure `minimumFractionDigits: 0` y `maximumFractionDigits: 0` con el locale `es-CO`.
