# Graph Report - restaurante-xeiva  (2026-08-27)

## Corpus Check
- 158 files · ~86,390 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 828 nodes · 1916 edges · 46 communities (38 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.7)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8173f678`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- scripts
- compilerOptions
- tables-screen.tsx
- Arquitectura — Restaurante Xeiva
- getServerClient
- app/layout.tsx
- dependencies
- ventas/page.tsx
- chart.tsx
- order-screen.tsx
- getBrowserClient
- dropdown-menu.tsx
- components.json
- eslint.config.mjs
- guards.ts
- order-detail.tsx
- formatMoney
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
- check-tailwind-classes.mjs
- cn
- conflicts-screen.tsx
- ventas/queries.ts
- admin/page.tsx
- Contexto del proyecto — Plataforma Web para Restaurante
- Restaurante Xeiva
- Decisiones de frontend
- Modelo de datos
- Puesta en marcha

## God Nodes (most connected - your core abstractions)
1. `cn()` - 108 edges
2. `getBrowserClient()` - 44 edges
3. `formatMoney()` - 39 edges
4. `getServerClient()` - 36 edges
5. `requireRole()` - 35 edges
6. `Button()` - 33 edges
7. `failure()` - 24 edges
8. `parseForm()` - 18 edges
9. `scripts` - 18 edges
10. `compilerOptions` - 16 edges

## Surprising Connections (you probably didn't know these)
- `AdminLayout()` --calls--> `requireRole()`  [EXTRACTED]
  app/(admin)/layout.tsx → modules/auth/guards.ts
- `CajaLayout()` --calls--> `requireRole()`  [EXTRACTED]
  app/(caja)/layout.tsx → modules/auth/guards.ts
- `MeseroPage()` --calls--> `requireRole()`  [EXTRACTED]
  app/(mesero)/mesero/page.tsx → modules/auth/guards.ts
- `CardAction()` --calls--> `cn()`  [EXTRACTED]
  components/ui/card.tsx → lib/utils.ts
- `CardFooter()` --calls--> `cn()`  [EXTRACTED]
  components/ui/card.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (46 total, 8 thin omitted)

### Community 0 - "scripts"
Cohesion: 0.05
Nodes (43): eslint, eslint-config-next, fake-indexeddb, devDependencies, eslint, eslint-config-next, fake-indexeddb, tailwindcss (+35 more)

### Community 1 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 2 - "tables-screen.tsx"
Cohesion: 0.14
Nodes (19): metadata, Badge(), badgeVariants, stateOf(), TablesScreen(), RoomSection(), RoomTag(), stateOf() (+11 more)

### Community 3 - "Arquitectura — Restaurante Xeiva"
Cohesion: 0.18
Nodes (11): Arquitectura — Restaurante Xeiva, Contratos por módulo, El punto de falla más probable: expiración del JWT offline, El rol se resuelve contra `profiles`, no contra el JWT, Idempotencia y flujo offline, Matriz de permisos, Principios, Realtime (+3 more)

### Community 4 - "getServerClient"
Cohesion: 0.06
Nodes (81): MenuPage(), metadata, metadata, SalonesPage(), MeseroLayout(), PrintLayout(), ActionResult, failure() (+73 more)

### Community 5 - "app/layout.tsx"
Cohesion: 0.33
Nodes (4): metadata, montserrat, viewport, Toaster()

### Community 6 - "dependencies"
Cohesion: 0.04
Nodes (45): @base-ui/react, class-variance-authority, clsx, dexie, dexie-react-hooks, @hookform/resolvers, lucide-react, next (+37 more)

### Community 7 - "ventas/page.tsx"
Cohesion: 0.16
Nodes (18): metadata, metadata, Field(), FormDialog(), Table(), TableBody(), TableCaption(), TableCell() (+10 more)

### Community 8 - "chart.tsx"
Cohesion: 0.15
Nodes (16): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), INITIAL_DIMENSION (+8 more)

### Community 9 - "order-screen.tsx"
Cohesion: 0.08
Nodes (43): FormAction, AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader() (+35 more)

### Community 10 - "getBrowserClient"
Cohesion: 0.06
Nodes (69): getBrowserClient(), MenuPicker(), refreshMenuCache(), Snapshot, ConflictsScreen(), MeseroLogout(), clearServiceWorkerCaches(), ServiceWorkerRegistrar() (+61 more)

### Community 11 - "dropdown-menu.tsx"
Cohesion: 0.12
Nodes (14): AdminLayout(), DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator() (+6 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 14 - "guards.ts"
Cohesion: 0.13
Nodes (16): UsuariosPage(), LoginPage(), CajaLayout(), MeseroPage(), metadata, RootPage(), AppHeader(), NavItem (+8 more)

### Community 15 - "order-detail.tsx"
Cohesion: 0.17
Nodes (15): metadata, metadata, addItemsToTable(), changeItemNote(), changeItemQty(), deleteItem(), getTicket(), markPrinted() (+7 more)

### Community 16 - "formatMoney"
Cohesion: 0.05
Nodes (50): metadata, metadata, metadata, Input(), Label(), formatForDisplay(), GROUPER, MoneyInput() (+42 more)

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

### Community 37 - "cn"
Cohesion: 0.20
Nodes (14): Wordmark(), AlertDialogMedia(), AlertDialogOverlay(), SelectContent(), SelectGroup(), SelectItem(), SelectLabel(), SelectScrollDownButton() (+6 more)

### Community 38 - "conflicts-screen.tsx"
Cohesion: 0.24
Nodes (12): metadata, Card(), CardAction(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardTitle() (+4 more)

### Community 39 - "ventas/queries.ts"
Cohesion: 0.23
Nodes (12): AdminPage(), VentasPage(), AdminOverview, formatJornada(), formatJornadaShort(), getAdminOverview(), getSalesByWaiter(), getSalesSummary() (+4 more)

### Community 40 - "admin/page.tsx"
Cohesion: 0.21
Nodes (7): metadata, BLOQUE_INTERACTIVO, SUPERFICIE_INTERACTIVA, ADMIN_SECTIONS, PaymentSplit(), StatRow(), StatTile()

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

## Knowledge Gaps
- **255 isolated node(s):** `[email, password]`, `jar`, `supabase`, `metadata`, `metadata` (+250 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `tables-screen.tsx`, `getServerClient`, `conflicts-screen.tsx`, `ventas/queries.ts`, `admin/page.tsx`, `order-screen.tsx`, `chart.tsx`, `dropdown-menu.tsx`, `ventas/page.tsx`, `getBrowserClient`, `order-detail.tsx`, `formatMoney`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Why does `Button()` connect `order-screen.tsx` to `tables-screen.tsx`, `getServerClient`, `cn`, `conflicts-screen.tsx`, `ventas/page.tsx`, `getBrowserClient`, `guards.ts`, `order-detail.tsx`, `formatMoney`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Why does `formatMoney()` connect `formatMoney` to `tables-screen.tsx`, `getServerClient`, `ventas/page.tsx`, `admin/page.tsx`, `order-screen.tsx`, `ventas/queries.ts`, `getBrowserClient`, `chart.tsx`, `order-detail.tsx`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **What connects `[email, password]`, `jar`, `supabase` to the rest of the system?**
  _255 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.045454545454545456 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Should `tables-screen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14039408866995073 - nodes in this community are weakly interconnected._