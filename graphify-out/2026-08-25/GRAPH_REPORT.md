# Graph Report - restaurante-xeiva  (2026-08-25)

## Corpus Check
- 149 files · ~77,820 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 779 nodes · 1797 edges · 49 communities (42 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.7)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5d2c656b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- scripts
- compilerOptions
- sync-engine.ts
- Arquitectura — Restaurante Xeiva
- getServerClient
- app/layout.tsx
- dependencies
- menu-picker-view.tsx
- usuarios/page.tsx
- tables-screen.tsx
- guards.ts
- cn
- components.json
- eslint.config.mjs
- getBrowserClient
- order-detail.tsx
- utils.ts
- next.config.ts
- ventas.mjs
- admin.mjs
- generate-icons.mjs
- arqueo.mjs
- pagos.mjs
- frontend.md
- auth-guards.mjs
- backend-supabase.md
- service-worker.ts
- postcss.config.mjs
- architect.md
- qa.md
- _cookies.mjs
- proxy.ts
- mesero-app.tsx
- db.ts
- checkout.tsx
- order-screen.tsx
- arqueo-panel.tsx
- formatMoney
- ventas/queries.ts
- Contexto del proyecto — Plataforma Web para Restaurante
- Restaurante Xeiva
- Decisiones de frontend
- Modelo de datos
- Puesta en marcha
- offline-provider.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 95 edges
2. `getBrowserClient()` - 44 edges
3. `formatMoney()` - 36 edges
4. `getServerClient()` - 35 edges
5. `requireRole()` - 35 edges
6. `Button()` - 31 edges
7. `failure()` - 24 edges
8. `parseForm()` - 18 edges
9. `scripts` - 17 edges
10. `compilerOptions` - 16 edges

## Surprising Connections (you probably didn't know these)
- `AdminLayout()` --calls--> `requireRole()`  [EXTRACTED]
  app/(admin)/layout.tsx → modules/auth/guards.ts
- `CajaLayout()` --calls--> `requireRole()`  [EXTRACTED]
  app/(caja)/layout.tsx → modules/auth/guards.ts
- `MeseroPage()` --calls--> `requireRole()`  [EXTRACTED]
  app/(mesero)/mesero/page.tsx → modules/auth/guards.ts
- `AlertDialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  components/ui/alert-dialog.tsx → lib/utils.ts
- `AlertDialogMedia()` --calls--> `cn()`  [EXTRACTED]
  components/ui/alert-dialog.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (49 total, 7 thin omitted)

### Community 0 - "scripts"
Cohesion: 0.05
Nodes (42): eslint, eslint-config-next, fake-indexeddb, devDependencies, eslint, eslint-config-next, fake-indexeddb, tailwindcss (+34 more)

### Community 1 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 2 - "sync-engine.ts"
Cohesion: 0.17
Nodes (21): ConflictCard(), ConflictsScreen(), EXPLANATIONS, Draft, OutboxOp, SubmitOrderPayload, discardOp(), markOpConflict() (+13 more)

### Community 3 - "Arquitectura — Restaurante Xeiva"
Cohesion: 0.18
Nodes (11): Arquitectura — Restaurante Xeiva, Contratos por módulo, El punto de falla más probable: expiración del JWT offline, El rol se resuelve contra `profiles`, no contra el JWT, Idempotencia y flujo offline, Matriz de permisos, Principios, Realtime (+3 more)

### Community 4 - "getServerClient"
Cohesion: 0.06
Nodes (77): MenuPage(), metadata, metadata, SalonesPage(), MeseroLayout(), PrintLayout(), ActionResult, failure() (+69 more)

### Community 5 - "app/layout.tsx"
Cohesion: 0.33
Nodes (4): metadata, montserrat, viewport, Toaster()

### Community 6 - "dependencies"
Cohesion: 0.05
Nodes (43): @base-ui/react, class-variance-authority, clsx, dexie, dexie-react-hooks, @hookform/resolvers, lucide-react, next (+35 more)

### Community 7 - "menu-picker-view.tsx"
Cohesion: 0.10
Nodes (37): Field(), FormAction, FormDialog(), Button(), buttonVariants, Dialog(), DialogContent(), DialogDescription() (+29 more)

### Community 8 - "usuarios/page.tsx"
Cohesion: 0.23
Nodes (11): metadata, Badge(), badgeVariants, Table(), TableBody(), TableCaption(), TableCell(), TableFooter() (+3 more)

### Community 9 - "tables-screen.tsx"
Cohesion: 0.15
Nodes (17): metadata, stateOf(), TablesScreen(), RoomSection(), RoomTag(), stateOf(), TableCard(), TableMap() (+9 more)

### Community 10 - "guards.ts"
Cohesion: 0.16
Nodes (14): UsuariosPage(), AdminLayout(), LoginPage(), CajaLayout(), RootPage(), AppHeader(), NavItem, LogoutButton() (+6 more)

### Community 11 - "cn"
Cohesion: 0.12
Nodes (20): DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut(), DropdownMenuSubContent() (+12 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 14 - "getBrowserClient"
Cohesion: 0.34
Nodes (14): getBrowserClient(), refreshMenuCache(), emit(), isNetworkError(), Listener, listeners, reportReachable(), reportUnreachable() (+6 more)

### Community 15 - "order-detail.tsx"
Cohesion: 0.07
Nodes (35): metadata, metadata, metadata, RPC_ERROR_MESSAGES, RpcError, RpcResult, closeCheck(), getReceipt() (+27 more)

### Community 16 - "utils.ts"
Cohesion: 0.23
Nodes (9): Input(), Label(), formatForDisplay(), GROUPER, MoneyInput(), parseMoneyInput(), Separator(), LoginForm() (+1 more)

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

### Community 23 - "frontend.md"
Cohesion: 0.33
Nodes (5): Al entregar, Fuera de tu alcance, Vista Admin, Vista Caja (estación fija), Vista Mesero (celular, PWA)

### Community 25 - "backend-supabase.md"
Cohesion: 0.40
Nodes (4): Al entregar, Fuera de tu alcance, Restricciones del dominio a respetar, Tu responsabilidad

### Community 29 - "architect.md"
Cohesion: 0.50
Nodes (3): Al entregar un diseño, Restricciones importantes del dominio a respetar en el diseño, Tu responsabilidad

### Community 30 - "qa.md"
Cohesion: 0.50
Nodes (3): Al entregar, Fuera de tu alcance, Tu responsabilidad

### Community 31 - "_cookies.mjs"
Cohesion: 0.50
Nodes (3): [email, password], jar, supabase

### Community 36 - "mesero-app.tsx"
Cohesion: 0.18
Nodes (14): MeseroPage(), metadata, MeseroLogout(), clearServiceWorkerCaches(), ServiceWorkerRegistrar(), unregisterInDev(), CachedTable, clearLocalData() (+6 more)

### Community 37 - "db.ts"
Cohesion: 0.14
Nodes (9): MenuPicker(), Snapshot, CachedMenu, db, OutboxStatus, BANDEJA, rpc, TABLE (+1 more)

### Community 38 - "checkout.tsx"
Cohesion: 0.15
Nodes (14): metadata, SECTIONS, metadata, metadata, Wordmark(), Card(), CardAction(), CardContent() (+6 more)

### Community 39 - "order-screen.tsx"
Cohesion: 0.15
Nodes (20): AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader(), AlertDialogMedia() (+12 more)

### Community 40 - "arqueo-panel.tsx"
Cohesion: 0.14
Nodes (16): metadata, Textarea(), addCashMovement(), amendCashSession(), CashMovement, CashSession, CashSessionDetail, closeCashSession() (+8 more)

### Community 41 - "formatMoney"
Cohesion: 0.26
Nodes (9): metadata, COP, formatMoney(), JornadaBars(), PaymentSplit(), RankedBars(), StatTile(), PRESETS (+1 more)

### Community 42 - "ventas/queries.ts"
Cohesion: 0.31
Nodes (9): VentasPage(), formatJornada(), formatJornadaShort(), getSalesByWaiter(), getSalesSummary(), listJornadas(), resolveRange(), SalesSummary (+1 more)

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

### Community 48 - "offline-provider.tsx"
Cohesion: 0.29
Nodes (8): SyncBadge(), ConnectionStatus, getConnectionStatus(), subscribeConnection(), OfflineContext, OfflineContextValue, OfflineProvider(), useOffline()

## Knowledge Gaps
- **244 isolated node(s):** `[email, password]`, `jar`, `supabase`, `metadata`, `metadata` (+239 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `checkout.tsx`, `menu-picker-view.tsx`, `usuarios/page.tsx`, `order-screen.tsx`, `arqueo-panel.tsx`, `tables-screen.tsx`, `formatMoney`, `order-detail.tsx`, `utils.ts`, `offline-provider.tsx`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Why does `Button()` connect `menu-picker-view.tsx` to `sync-engine.ts`, `getServerClient`, `db.ts`, `mesero-app.tsx`, `order-screen.tsx`, `arqueo-panel.tsx`, `checkout.tsx`, `guards.ts`, `cn`, `tables-screen.tsx`, `formatMoney`, `order-detail.tsx`, `utils.ts`, `offline-provider.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Why does `getBrowserClient()` connect `getBrowserClient` to `sync-engine.ts`, `mesero-app.tsx`, `db.ts`, `menu-picker-view.tsx`, `arqueo-panel.tsx`, `order-screen.tsx`, `guards.ts`, `tables-screen.tsx`, `order-detail.tsx`, `utils.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **What connects `[email, password]`, `jar`, `supabase` to the rest of the system?**
  _244 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.046511627906976744 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Should `getServerClient` be split into smaller, more focused modules?**
  _Cohesion score 0.058678611422172455 - nodes in this community are weakly interconnected._