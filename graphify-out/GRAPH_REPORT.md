# Graph Report - restaurante-xeiva  (2026-08-26)

## Corpus Check
- 155 files · ~82,492 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 812 nodes · 1885 edges · 56 communities (49 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.7)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a3e10fd1`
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
- menu-picker-view.tsx
- ventas/page.tsx
- tables-screen.tsx
- connection.ts
- cn
- components.json
- eslint.config.mjs
- order-screen.tsx
- caja-actions.ts
- arqueo-panel.tsx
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
- drafts.ts
- mesero-app.tsx
- card.tsx
- usuarios/page.tsx
- sync-engine.ts
- db.types.ts
- menu/page.tsx
- Contexto del proyecto — Plataforma Web para Restaurante
- Restaurante Xeiva
- Decisiones de frontend
- Modelo de datos
- Puesta en marcha
- offline-provider.tsx
- getBrowserClient
- chart.tsx
- formatMoney
- arqueo/actions.ts
- offline.test.ts
- OrderDetail
- arqueo/page.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 106 edges
2. `getBrowserClient()` - 44 edges
3. `formatMoney()` - 39 edges
4. `getServerClient()` - 36 edges
5. `requireRole()` - 35 edges
6. `Button()` - 32 edges
7. `failure()` - 24 edges
8. `parseForm()` - 18 edges
9. `scripts` - 17 edges
10. `compilerOptions` - 16 edges

## Surprising Connections (you probably didn't know these)
- `AlertDialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  components/ui/alert-dialog.tsx → lib/utils.ts
- `AlertDialogMedia()` --calls--> `cn()`  [EXTRACTED]
  components/ui/alert-dialog.tsx → lib/utils.ts
- `CardAction()` --calls--> `cn()`  [EXTRACTED]
  components/ui/card.tsx → lib/utils.ts
- `CardFooter()` --calls--> `cn()`  [EXTRACTED]
  components/ui/card.tsx → lib/utils.ts
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  components/ui/dialog.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (56 total, 7 thin omitted)

### Community 0 - "scripts"
Cohesion: 0.05
Nodes (42): eslint, eslint-config-next, fake-indexeddb, devDependencies, eslint, eslint-config-next, fake-indexeddb, tailwindcss (+34 more)

### Community 1 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 2 - "db.ts"
Cohesion: 0.22
Nodes (11): ConflictCard(), ConflictsScreen(), EXPLANATIONS, CachedTable, Draft, DraftItem, OutboxOp, OutboxStatus (+3 more)

### Community 3 - "Arquitectura — Restaurante Xeiva"
Cohesion: 0.18
Nodes (11): Arquitectura — Restaurante Xeiva, Contratos por módulo, El punto de falla más probable: expiración del JWT offline, El rol se resuelve contra `profiles`, no contra el JWT, Idempotencia y flujo offline, Matriz de permisos, Principios, Realtime (+3 more)

### Community 4 - "getServerClient"
Cohesion: 0.06
Nodes (71): metadata, SalonesPage(), UsuariosPage(), AdminLayout(), LoginPage(), CajaLayout(), MeseroLayout(), MeseroPage() (+63 more)

### Community 5 - "app/layout.tsx"
Cohesion: 0.33
Nodes (4): metadata, montserrat, viewport, Toaster()

### Community 6 - "dependencies"
Cohesion: 0.04
Nodes (45): @base-ui/react, class-variance-authority, clsx, dexie, dexie-react-hooks, @hookform/resolvers, lucide-react, next (+37 more)

### Community 7 - "menu-picker-view.tsx"
Cohesion: 0.10
Nodes (36): Field(), FormAction, FormDialog(), Button(), buttonVariants, inferNativeButton(), Dialog(), DialogContent() (+28 more)

### Community 8 - "ventas/page.tsx"
Cohesion: 0.15
Nodes (18): AdminPage(), metadata, metadata, VentasPage(), PaymentSplit(), StatTile(), PRESETS, RangePicker() (+10 more)

### Community 9 - "tables-screen.tsx"
Cohesion: 0.19
Nodes (14): metadata, stateOf(), TablesScreen(), RoomSection(), RoomTag(), stateOf(), TableCard(), TableMap() (+6 more)

### Community 10 - "connection.ts"
Cohesion: 0.27
Nodes (14): refreshMenuCache(), Snapshot, emit(), isNetworkError(), Listener, listeners, reportReachable(), reportUnreachable() (+6 more)

### Community 11 - "cn"
Cohesion: 0.11
Nodes (24): DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut() (+16 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 14 - "order-screen.tsx"
Cohesion: 0.21
Nodes (11): AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader(), AlertDialogMedia() (+3 more)

### Community 15 - "caja-actions.ts"
Cohesion: 0.25
Nodes (10): metadata, addItemsToTable(), getTicket(), markPrinted(), messageFor(), Result, Ticket, voidItem() (+2 more)

### Community 16 - "arqueo-panel.tsx"
Cohesion: 0.15
Nodes (16): Badge(), badgeVariants, Input(), Label(), formatForDisplay(), GROUPER, MoneyInput(), parseMoneyInput() (+8 more)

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

### Community 36 - "drafts.ts"
Cohesion: 0.26
Nodes (13): MenuPicker(), db, enqueueDraft(), OrderScreen(), addItem(), changeQty(), draftTotal(), mutate() (+5 more)

### Community 37 - "mesero-app.tsx"
Cohesion: 0.27
Nodes (10): MeseroLogout(), clearServiceWorkerCaches(), ServiceWorkerRegistrar(), unregisterInDev(), clearLocalData(), countPending(), MeseroShell(), View (+2 more)

### Community 38 - "card.tsx"
Cohesion: 0.26
Nodes (9): metadata, Wordmark(), Card(), CardAction(), CardContent(), CardDescription(), CardFooter(), CardHeader() (+1 more)

### Community 39 - "usuarios/page.tsx"
Cohesion: 0.21
Nodes (12): metadata, Table(), TableBody(), TableCaption(), TableCell(), TableFooter(), TableHead(), TableHeader() (+4 more)

### Community 40 - "sync-engine.ts"
Cohesion: 0.31
Nodes (13): markOpConflict(), markOpDone(), markOpRetry(), nextPendingOp(), cancelRetry(), drainQueue(), flush(), nextDelay() (+5 more)

### Community 41 - "db.types.ts"
Cohesion: 0.13
Nodes (17): CompositeTypes, Constants, Database, DatabaseWithoutInternals, DefaultSchema, Enums, Json, Tables (+9 more)

### Community 42 - "menu/page.tsx"
Cohesion: 0.19
Nodes (14): MenuPage(), metadata, CreateCategoryDialog(), CreateMenuItemDialog(), CreateVariantDialog(), EditCategoryDialog(), EditMenuItemDialog(), EditVariantDialog() (+6 more)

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

### Community 49 - "getBrowserClient"
Cohesion: 0.21
Nodes (13): metadata, getBrowserClient(), closeCheck(), getReceipt(), messageFor(), PagosResult, PaymentEntry, Receipt (+5 more)

### Community 50 - "chart.tsx"
Cohesion: 0.16
Nodes (14): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), INITIAL_DIMENSION (+6 more)

### Community 51 - "formatMoney"
Cohesion: 0.17
Nodes (12): metadata, formatMoney(), closeCashSession(), CajaAbierta(), CerrarCaja(), PortionOption(), Checkout(), PaymentForm() (+4 more)

### Community 52 - "arqueo/actions.ts"
Cohesion: 0.22
Nodes (8): RPC_ERROR_MESSAGES, RpcError, RpcResult, amendCashSession(), CashMovement, CashSession, CashSessionDetail, Fail

### Community 53 - "offline.test.ts"
Cohesion: 0.25
Nodes (3): BANDEJA, rpc, TABLE

### Community 54 - "OrderDetail"
Cohesion: 0.33
Nodes (5): metadata, changeItemNote(), changeItemQty(), deleteItem(), OrderDetail()

### Community 55 - "arqueo/page.tsx"
Cohesion: 0.40
Nodes (3): metadata, getCashSession(), ArqueoPanel()

## Knowledge Gaps
- **252 isolated node(s):** `[email, password]`, `jar`, `supabase`, `metadata`, `metadata` (+247 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `getServerClient`, `card.tsx`, `menu-picker-view.tsx`, `ventas/page.tsx`, `usuarios/page.tsx`, `tables-screen.tsx`, `order-screen.tsx`, `arqueo-panel.tsx`, `offline-provider.tsx`, `chart.tsx`, `formatMoney`, `OrderDetail`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Why does `Button()` connect `menu-picker-view.tsx` to `db.ts`, `getServerClient`, `drafts.ts`, `mesero-app.tsx`, `ventas/page.tsx`, `tables-screen.tsx`, `menu/page.tsx`, `cn`, `order-screen.tsx`, `caja-actions.ts`, `arqueo-panel.tsx`, `offline-provider.tsx`, `getBrowserClient`, `formatMoney`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Why does `formatMoney()` connect `formatMoney` to `drafts.ts`, `menu-picker-view.tsx`, `ventas/page.tsx`, `tables-screen.tsx`, `menu/page.tsx`, `order-screen.tsx`, `arqueo-panel.tsx`, `getBrowserClient`, `chart.tsx`, `OrderDetail`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **What connects `[email, password]`, `jar`, `supabase` to the rest of the system?**
  _252 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.046511627906976744 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Should `getServerClient` be split into smaller, more focused modules?**
  _Cohesion score 0.060917343526039176 - nodes in this community are weakly interconnected._