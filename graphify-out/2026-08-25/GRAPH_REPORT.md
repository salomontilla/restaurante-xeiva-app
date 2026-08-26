# Graph Report - restaurante-xeiva  (2026-08-25)

## Corpus Check
- 148 files · ~75,896 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 774 nodes · 1775 edges · 35 communities (28 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.7)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a6ed790b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- scripts
- compilerOptions
- getBrowserClient
- Contexto del proyecto — Plataforma Web para Restaurante
- getServerClient
- app/layout.tsx
- dependencies
- order-screen.tsx
- formatMoney
- tables-screen.tsx
- cn
- components.json
- eslint.config.mjs
- pagos/actions.ts
- order-detail.tsx
- usuarios/page.tsx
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

## God Nodes (most connected - your core abstractions)
1. `cn()` - 99 edges
2. `getBrowserClient()` - 44 edges
3. `getServerClient()` - 35 edges
4. `requireRole()` - 35 edges
5. `formatMoney()` - 34 edges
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

## Communities (35 total, 7 thin omitted)

### Community 0 - "scripts"
Cohesion: 0.05
Nodes (42): eslint, eslint-config-next, fake-indexeddb, devDependencies, eslint, eslint-config-next, fake-indexeddb, tailwindcss (+34 more)

### Community 1 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 2 - "getBrowserClient"
Cohesion: 0.06
Nodes (76): MeseroPage(), metadata, getBrowserClient(), LogoutButton(), MenuPicker(), refreshMenuCache(), Snapshot, ConflictCard() (+68 more)

### Community 3 - "Contexto del proyecto — Plataforma Web para Restaurante"
Cohesion: 0.04
Nodes (46): Contexto del proyecto — Plataforma Web para Restaurante, Convenciones del proyecto, Descripción general, Diseño y marca, graphify, Módulos del sistema, Reglas de negocio clave, Roles y flujo principal (+38 more)

### Community 4 - "getServerClient"
Cohesion: 0.06
Nodes (77): MenuPage(), metadata, metadata, SalonesPage(), MeseroLayout(), PrintLayout(), ActionResult, failure() (+69 more)

### Community 5 - "app/layout.tsx"
Cohesion: 0.33
Nodes (4): metadata, montserrat, viewport, Toaster()

### Community 6 - "dependencies"
Cohesion: 0.05
Nodes (43): @base-ui/react, class-variance-authority, clsx, dexie, dexie-react-hooks, @hookform/resolvers, lucide-react, next (+35 more)

### Community 7 - "order-screen.tsx"
Cohesion: 0.09
Nodes (34): FormAction, AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader() (+26 more)

### Community 8 - "formatMoney"
Cohesion: 0.19
Nodes (18): metadata, VentasPage(), formatMoney(), CajaAbierta(), JornadaBars(), PaymentSplit(), RankedBars(), StatTile() (+10 more)

### Community 9 - "tables-screen.tsx"
Cohesion: 0.12
Nodes (22): metadata, Badge(), badgeVariants, LegendDot(), stateOf(), TablesScreen(), RoomSection(), RoomTag() (+14 more)

### Community 11 - "cn"
Cohesion: 0.05
Nodes (58): metadata, SECTIONS, metadata, metadata, Card(), CardAction(), CardContent(), CardDescription() (+50 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 14 - "pagos/actions.ts"
Cohesion: 0.12
Nodes (19): metadata, RPC_ERROR_MESSAGES, RpcError, RpcResult, getReceipt(), messageFor(), PagosResult, PaymentEntry (+11 more)

### Community 15 - "order-detail.tsx"
Cohesion: 0.13
Nodes (19): metadata, metadata, metadata, Checkout(), addItemsToTable(), changeItemNote(), changeItemQty(), deleteItem() (+11 more)

### Community 16 - "usuarios/page.tsx"
Cohesion: 0.10
Nodes (28): metadata, UsuariosPage(), AdminLayout(), LoginPage(), CajaLayout(), RootPage(), AppHeader(), NavItem (+20 more)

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

## Knowledge Gaps
- **247 isolated node(s):** `[email, password]`, `jar`, `supabase`, `metadata`, `metadata` (+242 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `getBrowserClient`, `order-screen.tsx`, `formatMoney`, `tables-screen.tsx`, `pagos/actions.ts`, `order-detail.tsx`, `usuarios/page.tsx`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Why does `Button()` connect `order-screen.tsx` to `getBrowserClient`, `getServerClient`, `formatMoney`, `tables-screen.tsx`, `cn`, `pagos/actions.ts`, `order-detail.tsx`, `usuarios/page.tsx`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Why does `getBrowserClient()` connect `getBrowserClient` to `order-screen.tsx`, `tables-screen.tsx`, `cn`, `pagos/actions.ts`, `order-detail.tsx`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **What connects `[email, password]`, `jar`, `supabase` to the rest of the system?**
  _247 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.046511627906976744 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Should `getBrowserClient` be split into smaller, more focused modules?**
  _Cohesion score 0.0553290623179965 - nodes in this community are weakly interconnected._