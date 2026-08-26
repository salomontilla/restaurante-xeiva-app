# Graph Report - restaurante-xeiva  (2026-08-25)

## Corpus Check
- 149 files · ~78,154 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 780 nodes · 1799 edges · 49 communities (42 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.7)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5d2c656b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- scripts
- compilerOptions
- getBrowserClient
- Arquitectura — Restaurante Xeiva
- getServerClient
- app/layout.tsx
- dependencies
- menu-picker-view.tsx
- ventas/page.tsx
- tables-screen.tsx
- guards.ts
- cn
- components.json
- eslint.config.mjs
- menu/components/dialogs.tsx
- caja-actions.ts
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
- mesero/page.tsx
- auth/actions.ts
- arqueo-panel.tsx
- order-screen.tsx
- salones/page.tsx
- formatMoney
- db.types.ts
- Contexto del proyecto — Plataforma Web para Restaurante
- Restaurante Xeiva
- Decisiones de frontend
- Modelo de datos
- Puesta en marcha
- button.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 95 edges
2. `getBrowserClient()` - 44 edges
3. `formatMoney()` - 36 edges
4. `getServerClient()` - 35 edges
5. `requireRole()` - 35 edges
6. `Button()` - 32 edges
7. `failure()` - 24 edges
8. `parseForm()` - 18 edges
9. `scripts` - 17 edges
10. `compilerOptions` - 16 edges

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

## Communities (49 total, 7 thin omitted)

### Community 0 - "scripts"
Cohesion: 0.05
Nodes (42): eslint, eslint-config-next, fake-indexeddb, devDependencies, eslint, eslint-config-next, fake-indexeddb, tailwindcss (+34 more)

### Community 1 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 2 - "getBrowserClient"
Cohesion: 0.06
Nodes (70): getBrowserClient(), MenuPicker(), refreshMenuCache(), Snapshot, ConflictCard(), ConflictsScreen(), MeseroLogout(), clearServiceWorkerCaches() (+62 more)

### Community 3 - "Arquitectura — Restaurante Xeiva"
Cohesion: 0.18
Nodes (11): Arquitectura — Restaurante Xeiva, Contratos por módulo, El punto de falla más probable: expiración del JWT offline, El rol se resuelve contra `profiles`, no contra el JWT, Idempotencia y flujo offline, Matriz de permisos, Principios, Realtime (+3 more)

### Community 4 - "getServerClient"
Cohesion: 0.21
Nodes (31): failure(), parseForm(), getServerClient(), renameStaff(), setStaffActive(), requireRole(), categorySchema, createCategory() (+23 more)

### Community 5 - "app/layout.tsx"
Cohesion: 0.33
Nodes (4): metadata, montserrat, viewport, Toaster()

### Community 6 - "dependencies"
Cohesion: 0.05
Nodes (43): @base-ui/react, class-variance-authority, clsx, dexie, dexie-react-hooks, @hookform/resolvers, lucide-react, next (+35 more)

### Community 7 - "menu-picker-view.tsx"
Cohesion: 0.11
Nodes (31): Field(), FormAction, FormDialog(), Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader() (+23 more)

### Community 8 - "ventas/page.tsx"
Cohesion: 0.15
Nodes (23): metadata, metadata, VentasPage(), Table(), TableBody(), TableCaption(), TableCell(), TableFooter() (+15 more)

### Community 9 - "tables-screen.tsx"
Cohesion: 0.15
Nodes (18): metadata, useOffline(), stateOf(), TablesScreen(), RoomSection(), RoomTag(), stateOf(), TableCard() (+10 more)

### Community 10 - "guards.ts"
Cohesion: 0.12
Nodes (18): UsuariosPage(), AdminLayout(), LoginPage(), metadata, CajaLayout(), MeseroLayout(), RootPage(), PrintLayout() (+10 more)

### Community 11 - "cn"
Cohesion: 0.11
Nodes (21): Wordmark(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut() (+13 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 14 - "menu/components/dialogs.tsx"
Cohesion: 0.19
Nodes (14): MenuPage(), metadata, CreateCategoryDialog(), CreateMenuItemDialog(), CreateVariantDialog(), EditCategoryDialog(), EditMenuItemDialog(), EditVariantDialog() (+6 more)

### Community 15 - "caja-actions.ts"
Cohesion: 0.06
Nodes (33): metadata, metadata, metadata, metadata, RPC_ERROR_MESSAGES, RpcError, RpcResult, amendCashSession() (+25 more)

### Community 16 - "utils.ts"
Cohesion: 0.26
Nodes (8): Input(), Label(), formatForDisplay(), GROUPER, MoneyInput(), parseMoneyInput(), Separator(), Method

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

### Community 36 - "mesero/page.tsx"
Cohesion: 0.50
Nodes (3): MeseroPage(), metadata, MeseroApp()

### Community 37 - "auth/actions.ts"
Cohesion: 0.17
Nodes (12): ActionResult, IDLE, getAdminClient(), createStaffUser(), createUserSchema, passwordSchema, renameSchema, resetStaffPassword() (+4 more)

### Community 38 - "arqueo-panel.tsx"
Cohesion: 0.14
Nodes (17): metadata, SECTIONS, Card(), CardAction(), CardContent(), CardDescription(), CardFooter(), CardHeader() (+9 more)

### Community 39 - "order-screen.tsx"
Cohesion: 0.23
Nodes (10): AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader(), AlertDialogMedia() (+2 more)

### Community 40 - "salones/page.tsx"
Cohesion: 0.25
Nodes (11): metadata, SalonesPage(), BulkTablesDialog(), CreateRoomDialog(), CreateTableDialog(), EditRoomDialog(), EditTableDialog(), DiningRoom (+3 more)

### Community 41 - "formatMoney"
Cohesion: 0.13
Nodes (19): metadata, Badge(), badgeVariants, COP, formatMoney(), CajaAbierta(), PortionOption(), closeCheck() (+11 more)

### Community 42 - "db.types.ts"
Cohesion: 0.18
Nodes (10): CompositeTypes, Constants, Database, DatabaseWithoutInternals, DefaultSchema, Enums, Json, Tables (+2 more)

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

### Community 48 - "button.tsx"
Cohesion: 0.33
Nodes (6): Button(), buttonVariants, inferNativeButton(), SyncBadge(), PRESETS, RangePicker()

## Knowledge Gaps
- **244 isolated node(s):** `[email, password]`, `jar`, `supabase`, `metadata`, `metadata` (+239 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `arqueo-panel.tsx`, `menu-picker-view.tsx`, `order-screen.tsx`, `formatMoney`, `ventas/page.tsx`, `tables-screen.tsx`, `caja-actions.ts`, `button.tsx`, `utils.ts`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Why does `Button()` connect `button.tsx` to `getBrowserClient`, `auth/actions.ts`, `arqueo-panel.tsx`, `menu-picker-view.tsx`, `order-screen.tsx`, `formatMoney`, `guards.ts`, `cn`, `salones/page.tsx`, `tables-screen.tsx`, `menu/components/dialogs.tsx`, `caja-actions.ts`, `utils.ts`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Why does `getBrowserClient()` connect `getBrowserClient` to `arqueo-panel.tsx`, `menu-picker-view.tsx`, `formatMoney`, `guards.ts`, `tables-screen.tsx`, `caja-actions.ts`, `utils.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **What connects `[email, password]`, `jar`, `supabase` to the rest of the system?**
  _244 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.046511627906976744 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Should `getBrowserClient` be split into smaller, more focused modules?**
  _Cohesion score 0.061711079943899017 - nodes in this community are weakly interconnected._