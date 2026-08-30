# Graph Report - restaurante-xeiva  (2026-08-29)

## Corpus Check
- 168 files · ~103,262 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 884 nodes · 2158 edges · 46 communities (38 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.6)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6aa48158`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- scripts
- compilerOptions
- db.ts
- Arquitectura — Restaurante Xeiva
- getServerClient
- app/layout.tsx
- dependencies
- formatMoney
- menu-picker-view.tsx
- getBrowserClient
- cn
- components.json
- eslint.config.mjs
- offline.test.ts
- arqueo-panel.tsx
- payment-form.tsx
- next.config.ts
- ventas.mjs
- admin.mjs
- generate-icons.mjs
- arqueo.mjs
- pagos.mjs
- sync-engine.ts
- auth-guards.mjs
- service-worker.ts
- postcss.config.mjs
- _cookies.mjs
- proxy.ts
- check-tailwind-classes.mjs
- mesero-app.tsx
- room-admin.tsx
- tables-screen.tsx
- Contexto del proyecto — Plataforma Web para Restaurante
- Restaurante Xeiva
- Decisiones de frontend
- Modelo de datos
- Puesta en marcha
- table-map.tsx
- order-screen.tsx
- gen-icons.mjs

## God Nodes (most connected - your core abstractions)
1. `cn()` - 126 edges
2. `getBrowserClient()` - 46 edges
3. `formatMoney()` - 39 edges
4. `getServerClient()` - 36 edges
5. `requireRole()` - 35 edges
6. `Button()` - 33 edges
7. `Icono()` - 33 edges
8. `failure()` - 24 edges
9. `scripts` - 19 edges
10. `parseForm()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `AdminLayout()` --calls--> `requireRole()`  [EXTRACTED]
  app/(admin)/layout.tsx → modules/auth/guards.ts
- `CajaLayout()` --calls--> `requireRole()`  [EXTRACTED]
  app/(caja)/layout.tsx → modules/auth/guards.ts
- `AlertDialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  components/ui/alert-dialog.tsx → lib/utils.ts
- `AlertDialogMedia()` --calls--> `cn()`  [EXTRACTED]
  components/ui/alert-dialog.tsx → lib/utils.ts
- `CardAction()` --calls--> `cn()`  [EXTRACTED]
  components/ui/card.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (46 total, 8 thin omitted)

### Community 0 - "scripts"
Cohesion: 0.04
Nodes (46): eslint, eslint-config-next, fake-indexeddb, @iconify-json/material-symbols, devDependencies, eslint, eslint-config-next, fake-indexeddb (+38 more)

### Community 1 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 2 - "db.ts"
Cohesion: 0.19
Nodes (11): Snapshot, ConnectionStatus, getConnectionStatus(), subscribeConnection(), CachedMenu, db, DraftItem, OutboxStatus (+3 more)

### Community 3 - "Arquitectura — Restaurante Xeiva"
Cohesion: 0.18
Nodes (11): Arquitectura — Restaurante Xeiva, Contratos por módulo, El punto de falla más probable: expiración del JWT offline, El rol se resuelve contra `profiles`, no contra el JWT, Idempotencia y flujo offline, Matriz de permisos, Principios, Realtime (+3 more)

### Community 4 - "getServerClient"
Cohesion: 0.06
Nodes (78): MenuPage(), metadata, UsuariosPage(), LoginPage(), metadata, MeseroLayout(), MeseroPage(), metadata (+70 more)

### Community 5 - "app/layout.tsx"
Cohesion: 0.29
Nodes (5): lato, metadata, montserrat, viewport, Toaster()

### Community 6 - "dependencies"
Cohesion: 0.04
Nodes (45): @base-ui/react, chart.js, class-variance-authority, clsx, dexie, dexie-react-hooks, @hookform/resolvers, next (+37 more)

### Community 7 - "formatMoney"
Cohesion: 0.12
Nodes (27): AdminPage(), metadata, metadata, VentasPage(), Page(), COP, formatMoney(), ADMIN_SECTIONS (+19 more)

### Community 9 - "menu-picker-view.tsx"
Cohesion: 0.06
Nodes (65): AdminLayout(), CajaLayout(), AppBar(), BloqueUsuario(), AppHeader(), BarraFlotante(), ItemBarra, FormAction (+57 more)

### Community 10 - "getBrowserClient"
Cohesion: 0.26
Nodes (17): getBrowserClient(), EstadoTurno, useTurno(), LoginForm(), refreshMenuCache(), emit(), isNetworkError(), Listener (+9 more)

### Community 11 - "cn"
Cohesion: 0.06
Nodes (46): metadata, Badge(), badgeVariants, DialogOverlay(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel() (+38 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 14 - "offline.test.ts"
Cohesion: 0.25
Nodes (3): BANDEJA, rpc, TABLE

### Community 15 - "arqueo-panel.tsx"
Cohesion: 0.06
Nodes (51): metadata, metadata, metadata, metadata, ActionBar(), Aviso(), PageHead(), Pildora() (+43 more)

### Community 16 - "payment-form.tsx"
Cohesion: 0.12
Nodes (21): metadata, Label(), Separator(), closeCheck(), getReceipt(), messageFor(), PagosResult, PaymentEntry (+13 more)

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

### Community 23 - "sync-engine.ts"
Cohesion: 0.19
Nodes (19): ConflictCard(), Draft, OutboxOp, SubmitOrderPayload, discardOp(), markOpConflict(), markOpDone(), markOpRetry() (+11 more)

### Community 31 - "_cookies.mjs"
Cohesion: 0.50
Nodes (3): [email, password], jar, supabase

### Community 39 - "mesero-app.tsx"
Cohesion: 0.20
Nodes (14): MenuPicker(), ConflictsScreen(), MeseroLogout(), clearServiceWorkerCaches(), ServiceWorkerRegistrar(), unregisterInDev(), SyncBadge(), clearLocalData() (+6 more)

### Community 40 - "room-admin.tsx"
Cohesion: 0.12
Nodes (23): metadata, SalonesPage(), Field(), FormDialog(), BLOQUE_INTERACTIVO, SUPERFICIE_INTERACTIVA, BulkTablesDialog(), CreateRoomDialog() (+15 more)

### Community 42 - "tables-screen.tsx"
Cohesion: 0.22
Nodes (12): CachedTable, desfaseCacheado(), progresoDelPedido(), stateOf(), TablesScreen(), avisar(), leer(), ordenarConFijadoPrimero() (+4 more)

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

### Community 48 - "table-map.tsx"
Cohesion: 0.11
Nodes (21): metadata, ChipSalon(), Resumen(), stateOf(), TableMap(), colorDisco(), colorEstado(), colorFicha() (+13 more)

### Community 49 - "order-screen.tsx"
Cohesion: 0.15
Nodes (22): AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader(), AlertDialogMedia() (+14 more)

### Community 51 - "gen-icons.mjs"
Cohesion: 0.25
Nodes (7): CATALOGO, cuerpo, destino, entradas, faltantes, require, set

## Knowledge Gaps
- **256 isolated node(s):** `[email, password]`, `jar`, `supabase`, `metadata`, `metadata` (+251 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `getServerClient`, `formatMoney`, `mesero-app.tsx`, `menu-picker-view.tsx`, `room-admin.tsx`, `arqueo-panel.tsx`, `payment-form.tsx`, `order-screen.tsx`, `table-map.tsx`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Why does `Button()` connect `menu-picker-view.tsx` to `getServerClient`, `mesero-app.tsx`, `room-admin.tsx`, `getBrowserClient`, `cn`, `tables-screen.tsx`, `arqueo-panel.tsx`, `payment-form.tsx`, `order-screen.tsx`, `table-map.tsx`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Why does `formatMoney()` connect `formatMoney` to `getServerClient`, `menu-picker-view.tsx`, `tables-screen.tsx`, `cn`, `arqueo-panel.tsx`, `payment-form.tsx`, `order-screen.tsx`, `table-map.tsx`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **What connects `[email, password]`, `jar`, `supabase` to the rest of the system?**
  _256 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Should `getServerClient` be split into smaller, more focused modules?**
  _Cohesion score 0.05524634096062667 - nodes in this community are weakly interconnected._