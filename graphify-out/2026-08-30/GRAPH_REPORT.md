# Graph Report - restaurante-xeiva  (2026-08-29)

## Corpus Check
- 170 files · ~105,260 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 890 nodes · 2176 edges · 43 communities (35 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.6)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6aa48158`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- scripts
- compilerOptions
- guards.ts
- Arquitectura — Restaurante Xeiva
- getServerClient
- app/layout.tsx
- dependencies
- formatMoney
- order-detail.tsx
- menu-picker-view.tsx
- getBrowserClient
- cn
- components.json
- eslint.config.mjs
- usuarios/page.tsx
- arqueo-panel.tsx
- pagos/actions.ts
- next.config.ts
- ventas.mjs
- admin.mjs
- generate-icons.mjs
- arqueo.mjs
- pagos.mjs
- money-input.tsx
- auth-guards.mjs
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
- table-map.tsx
- order-screen.tsx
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
9. `scripts` - 19 edges
10. `parseForm()` - 18 edges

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

## Communities (43 total, 8 thin omitted)

### Community 0 - "scripts"
Cohesion: 0.04
Nodes (46): eslint, eslint-config-next, fake-indexeddb, @iconify-json/material-symbols, devDependencies, eslint, eslint-config-next, fake-indexeddb (+38 more)

### Community 1 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 2 - "guards.ts"
Cohesion: 0.08
Nodes (28): UsuariosPage(), AdminLayout(), LoginPage(), metadata, CajaLayout(), MeseroPage(), metadata, RootPage() (+20 more)

### Community 3 - "Arquitectura — Restaurante Xeiva"
Cohesion: 0.18
Nodes (11): Arquitectura — Restaurante Xeiva, Contratos por módulo, El punto de falla más probable: expiración del JWT offline, El rol se resuelve contra `profiles`, no contra el JWT, Idempotencia y flujo offline, Matriz de permisos, Principios, Realtime (+3 more)

### Community 4 - "getServerClient"
Cohesion: 0.06
Nodes (79): MenuPage(), metadata, metadata, SalonesPage(), MeseroLayout(), PrintLayout(), Field(), FormDialog() (+71 more)

### Community 5 - "app/layout.tsx"
Cohesion: 0.29
Nodes (5): lato, metadata, montserrat, viewport, Toaster()

### Community 6 - "dependencies"
Cohesion: 0.04
Nodes (45): @base-ui/react, chart.js, class-variance-authority, clsx, dexie, dexie-react-hooks, @hookform/resolvers, next (+37 more)

### Community 7 - "formatMoney"
Cohesion: 0.08
Nodes (39): AdminPage(), metadata, metadata, VentasPage(), metadata, Page(), Pildora(), Section() (+31 more)

### Community 8 - "order-detail.tsx"
Cohesion: 0.15
Nodes (18): metadata, metadata, ActionBar(), addItemsToTable(), changeItemNote(), changeItemQty(), deleteItem(), getTicket() (+10 more)

### Community 9 - "menu-picker-view.tsx"
Cohesion: 0.07
Nodes (55): FormAction, Button(), buttonVariants, inferNativeButton(), Dialog(), DialogContent(), DialogDescription(), DialogFooter() (+47 more)

### Community 10 - "getBrowserClient"
Cohesion: 0.05
Nodes (87): getBrowserClient(), EstadoTurno, useTurno(), MenuPicker(), refreshMenuCache(), Snapshot, ConflictCard(), ConflictsScreen() (+79 more)

### Community 11 - "cn"
Cohesion: 0.11
Nodes (22): DialogOverlay(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut() (+14 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 14 - "usuarios/page.tsx"
Cohesion: 0.18
Nodes (14): metadata, Badge(), badgeVariants, Table(), TableBody(), TableCaption(), TableCell(), TableFooter() (+6 more)

### Community 15 - "arqueo-panel.tsx"
Cohesion: 0.11
Nodes (23): metadata, PageHead(), Card(), CardAction(), CardContent(), CardDescription(), CardFooter(), CardHeader() (+15 more)

### Community 16 - "pagos/actions.ts"
Cohesion: 0.13
Nodes (17): metadata, RPC_ERROR_MESSAGES, RpcError, RpcResult, closeCheck(), getReceipt(), messageFor(), PagosResult (+9 more)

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

### Community 23 - "money-input.tsx"
Cohesion: 0.60
Nodes (4): formatForDisplay(), GROUPER, MoneyInput(), parseMoneyInput()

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

### Community 48 - "table-map.tsx"
Cohesion: 0.06
Nodes (38): metadata, Aviso(), CompositeTypes, Constants, DatabaseWithoutInternals, DefaultSchema, Enums, Json (+30 more)

### Community 49 - "order-screen.tsx"
Cohesion: 0.19
Nodes (12): Volver(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader() (+4 more)

### Community 51 - "gen-icons.mjs"
Cohesion: 0.25
Nodes (7): CATALOGO, cuerpo, destino, entradas, faltantes, require, set

## Knowledge Gaps
- **258 isolated node(s):** `[email, password]`, `jar`, `supabase`, `metadata`, `metadata` (+253 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `guards.ts`, `getServerClient`, `formatMoney`, `order-detail.tsx`, `menu-picker-view.tsx`, `getBrowserClient`, `usuarios/page.tsx`, `arqueo-panel.tsx`, `table-map.tsx`, `order-screen.tsx`, `pagos/actions.ts`, `money-input.tsx`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Why does `Button()` connect `menu-picker-view.tsx` to `getServerClient`, `order-detail.tsx`, `getBrowserClient`, `cn`, `arqueo-panel.tsx`, `pagos/actions.ts`, `order-screen.tsx`, `table-map.tsx`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Why does `formatMoney()` connect `formatMoney` to `getServerClient`, `order-detail.tsx`, `menu-picker-view.tsx`, `getBrowserClient`, `arqueo-panel.tsx`, `pagos/actions.ts`, `order-screen.tsx`, `table-map.tsx`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **What connects `[email, password]`, `jar`, `supabase` to the rest of the system?**
  _258 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Should `guards.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08170731707317073 - nodes in this community are weakly interconnected._