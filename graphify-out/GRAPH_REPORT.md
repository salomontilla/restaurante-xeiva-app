# Graph Report - restaurante-xeiva  (2026-08-30)

## Corpus Check
- 172 files · ~106,079 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 894 nodes · 2180 edges · 43 communities (34 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.6)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `887f1642`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- scripts
- compilerOptions
- usuarios/page.tsx
- Arquitectura — Restaurante Xeiva
- getServerClient
- room-admin.tsx
- dependencies
- formatMoney
- order-screen.tsx
- menu-picker-view.tsx
- getBrowserClient
- cn
- components.json
- eslint.config.mjs
- menu/page.tsx
- db.types.ts
- auth/actions.ts
- next.config.ts
- ventas.mjs
- admin.mjs
- generate-icons.mjs
- arqueo.mjs
- pagos.mjs
- guards.ts
- auth-guards.mjs
- check-migraciones.sh
- service-worker.ts
- postcss.config.mjs
- _cookies.mjs
- proxy.ts
- check-tailwind-classes.mjs
- Contexto del proyecto — Plataforma Web para Restaurante
- Restaurante Xeiva
- Decisiones de frontend
- Modelo de datos
- Puesta en marcha
- tables-screen.tsx
- gen-icons.mjs

## God Nodes (most connected - your core abstractions)
1. `cn()` - 126 edges
2. `getBrowserClient()` - 46 edges
3. `formatMoney()` - 39 edges
4. `getServerClient()` - 37 edges
5. `requireRole()` - 35 edges
6. `Button()` - 33 edges
7. `Icono()` - 33 edges
8. `failure()` - 24 edges
9. `scripts` - 20 edges
10. `parseForm()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `AdminLayout()` --calls--> `requireRole()`  [EXTRACTED]
  app/(admin)/layout.tsx → modules/auth/guards.ts
- `CajaLayout()` --calls--> `requireRole()`  [EXTRACTED]
  app/(caja)/layout.tsx → modules/auth/guards.ts
- `MeseroLayout()` --calls--> `requireRole()`  [EXTRACTED]
  app/(mesero)/layout.tsx → modules/auth/guards.ts
- `MeseroPage()` --calls--> `requireRole()`  [EXTRACTED]
  app/(mesero)/mesero/page.tsx → modules/auth/guards.ts
- `PrintLayout()` --calls--> `requireRole()`  [EXTRACTED]
  app/(print)/layout.tsx → modules/auth/guards.ts

## Import Cycles
- None detected.

## Communities (43 total, 9 thin omitted)

### Community 0 - "scripts"
Cohesion: 0.04
Nodes (47): eslint, eslint-config-next, fake-indexeddb, @iconify-json/material-symbols, devDependencies, eslint, eslint-config-next, fake-indexeddb (+39 more)

### Community 1 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 2 - "usuarios/page.tsx"
Cohesion: 0.07
Nodes (36): metadata, UsuariosPage(), AdminLayout(), LoginPage(), metadata, CajaLayout(), RootPage(), AppHeader() (+28 more)

### Community 3 - "Arquitectura — Restaurante Xeiva"
Cohesion: 0.18
Nodes (11): Arquitectura — Restaurante Xeiva, Contratos por módulo, El punto de falla más probable: expiración del JWT offline, El rol se resuelve contra `profiles`, no contra el JWT, Idempotencia y flujo offline, Matriz de permisos, Principios, Realtime (+3 more)

### Community 4 - "getServerClient"
Cohesion: 0.21
Nodes (31): failure(), parseForm(), getServerClient(), renameStaff(), setStaffActive(), requireRole(), categorySchema, createCategory() (+23 more)

### Community 5 - "room-admin.tsx"
Cohesion: 0.15
Nodes (18): metadata, SalonesPage(), BLOQUE_INTERACTIVO, SUPERFICIE_INTERACTIVA, BulkTablesDialog(), CreateRoomDialog(), CreateTableDialog(), EditRoomDialog() (+10 more)

### Community 6 - "dependencies"
Cohesion: 0.04
Nodes (45): @base-ui/react, chart.js, class-variance-authority, clsx, dexie, dexie-react-hooks, @hookform/resolvers, next (+37 more)

### Community 7 - "formatMoney"
Cohesion: 0.05
Nodes (56): AdminPage(), metadata, VentasPage(), metadata, Separator(), COP, formatMoney(), CajaAbierta() (+48 more)

### Community 8 - "order-screen.tsx"
Cohesion: 0.06
Nodes (43): metadata, metadata, metadata, metadata, metadata, ActionBar(), Aviso(), Page() (+35 more)

### Community 9 - "menu-picker-view.tsx"
Cohesion: 0.07
Nodes (54): lato, metadata, montserrat, viewport, FormAction, Button(), buttonVariants, inferNativeButton() (+46 more)

### Community 10 - "getBrowserClient"
Cohesion: 0.06
Nodes (74): getBrowserClient(), EstadoTurno, useTurno(), refreshMenuCache(), Snapshot, ConflictCard(), ConflictsScreen(), EXPLANATIONS (+66 more)

### Community 11 - "cn"
Cohesion: 0.05
Nodes (57): AppBar(), BloqueUsuario(), CONTENEDOR, Wordmark(), Badge(), badgeVariants, Card(), CardAction() (+49 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 14 - "menu/page.tsx"
Cohesion: 0.16
Nodes (17): MenuPage(), metadata, AdminNote(), AdminPageHeader(), adminSection, CreateCategoryDialog(), CreateMenuItemDialog(), CreateVariantDialog() (+9 more)

### Community 15 - "db.types.ts"
Cohesion: 0.18
Nodes (10): CompositeTypes, Constants, Database, DatabaseWithoutInternals, DefaultSchema, Enums, Json, Tables (+2 more)

### Community 16 - "auth/actions.ts"
Cohesion: 0.25
Nodes (8): ActionResult, IDLE, getAdminClient(), createStaffUser(), createUserSchema, passwordSchema, renameSchema, resetStaffPassword()

### Community 18 - "ventas.mjs"
Cohesion: 0.20
Nodes (4): admin, BANDEJA, GASEOSA, [J1, J2, J3]

### Community 19 - "admin.mjs"
Cohesion: 0.22
Nodes (4): db, PAGES, rows, suffix

### Community 20 - "generate-icons.mjs"
Cohesion: 0.32
Nodes (6): BG, chunk(), crc32(), FG, OUT, png()

### Community 21 - "arqueo.mjs"
Cohesion: 0.33
Nodes (3): admin, now(), venderYCobrar()

### Community 23 - "guards.ts"
Cohesion: 0.22
Nodes (5): MeseroLayout(), MeseroPage(), metadata, PrintLayout(), MeseroApp()

### Community 31 - "_cookies.mjs"
Cohesion: 0.50
Nodes (3): [email, password], jar, supabase

### Community 43 - "Contexto del proyecto — Plataforma Web para Restaurante"
Cohesion: 0.20
Nodes (10): Contexto del proyecto — Plataforma Web para Restaurante, Convenciones del proyecto, Descripción general, Diseño y marca, graphify, Módulos del sistema, Reglas de negocio clave, Roles y flujo principal (+2 more)

### Community 44 - "Restaurante Xeiva"
Cohesion: 0.22
Nodes (6): This is NOT the Next.js you know, Estado, Estructura, Requisitos de infraestructura (no son código), Restaurante Xeiva, Stack

### Community 45 - "Decisiones de frontend"
Cohesion: 0.25
Nodes (8): Acceso a datos: híbrido por módulo, Arqueo de caja, Decisiones de frontend, Navegación de la vista de mesero, Notas por línea, Offline: Dexie/IndexedDB + outbox propio, Reportes (Fase 7), UI: shadcn/ui sobre Tailwind v4

### Community 46 - "Modelo de datos"
Cohesion: 0.29
Nodes (7): Dinero, Estado de mesa: derivado, no almacenado, Impresión por línea, Jornada de negocio, Modelo de datos, Subcuentas (`order_checks`), Variantes de plato

### Community 47 - "Puesta en marcha"
Cohesion: 0.40
Nodes (5): Desarrollo, Migraciones y tipos, Pruebas, Puesta en marcha, Supabase local

### Community 48 - "tables-screen.tsx"
Cohesion: 0.08
Nodes (32): metadata, desfaseCacheado(), progresoDelPedido(), stateOf(), TablesScreen(), avisar(), leer(), ordenarConFijadoPrimero() (+24 more)

### Community 51 - "gen-icons.mjs"
Cohesion: 0.25
Nodes (7): CATALOGO, cuerpo, destino, entradas, faltantes, require, set

## Knowledge Gaps
- **259 isolated node(s):** `[email, password]`, `jar`, `supabase`, `metadata`, `metadata` (+254 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `usuarios/page.tsx`, `room-admin.tsx`, `formatMoney`, `order-screen.tsx`, `menu-picker-view.tsx`, `getBrowserClient`, `menu/page.tsx`, `tables-screen.tsx`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Why does `Button()` connect `menu-picker-view.tsx` to `usuarios/page.tsx`, `room-admin.tsx`, `formatMoney`, `order-screen.tsx`, `getBrowserClient`, `cn`, `menu/page.tsx`, `tables-screen.tsx`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Why does `formatMoney()` connect `formatMoney` to `order-screen.tsx`, `menu-picker-view.tsx`, `getBrowserClient`, `cn`, `menu/page.tsx`, `tables-screen.tsx`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **What connects `[email, password]`, `jar`, `supabase` to the rest of the system?**
  _259 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Should `usuarios/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06821480406386067 - nodes in this community are weakly interconnected._