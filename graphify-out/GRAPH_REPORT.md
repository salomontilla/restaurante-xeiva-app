# Graph Report - restaurante-xeiva  (2026-08-25)

## Corpus Check
- 149 files · ~76,987 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 780 nodes · 1801 edges · 38 communities (31 shown, 7 thin omitted)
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
- menu-picker-view.tsx
- arqueo-panel.tsx
- table-map.tsx
- menu/components/dialogs.tsx
- cn
- components.json
- eslint.config.mjs
- order-detail.tsx
- auth/actions.ts
- guards.ts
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
- salones/page.tsx
- db.types.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 100 edges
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
- `MeseroLayout()` --calls--> `requireRole()`  [EXTRACTED]
  app/(mesero)/layout.tsx → modules/auth/guards.ts
- `MeseroPage()` --calls--> `requireRole()`  [EXTRACTED]
  app/(mesero)/mesero/page.tsx → modules/auth/guards.ts
- `PrintLayout()` --calls--> `requireRole()`  [EXTRACTED]
  app/(print)/layout.tsx → modules/auth/guards.ts

## Import Cycles
- None detected.

## Communities (38 total, 7 thin omitted)

### Community 0 - "scripts"
Cohesion: 0.05
Nodes (42): eslint, eslint-config-next, fake-indexeddb, devDependencies, eslint, eslint-config-next, fake-indexeddb, tailwindcss (+34 more)

### Community 1 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 2 - "getBrowserClient"
Cohesion: 0.06
Nodes (75): MeseroPage(), metadata, getBrowserClient(), refreshMenuCache(), Snapshot, ConflictCard(), ConflictsScreen(), EXPLANATIONS (+67 more)

### Community 3 - "Contexto del proyecto — Plataforma Web para Restaurante"
Cohesion: 0.04
Nodes (46): Contexto del proyecto — Plataforma Web para Restaurante, Convenciones del proyecto, Descripción general, Diseño y marca, graphify, Módulos del sistema, Reglas de negocio clave, Roles y flujo principal (+38 more)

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
Nodes (32): FormAction, Button(), buttonVariants, Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader() (+24 more)

### Community 8 - "arqueo-panel.tsx"
Cohesion: 0.06
Nodes (56): metadata, SECTIONS, metadata, metadata, VentasPage(), metadata, metadata, metadata (+48 more)

### Community 9 - "table-map.tsx"
Cohesion: 0.14
Nodes (17): metadata, RoomSection(), RoomTag(), LegendDot(), stateOf(), TableCard(), TableMap(), MeseroTableState (+9 more)

### Community 10 - "menu/components/dialogs.tsx"
Cohesion: 0.19
Nodes (14): MenuPage(), metadata, CreateCategoryDialog(), CreateMenuItemDialog(), CreateVariantDialog(), EditCategoryDialog(), EditMenuItemDialog(), EditVariantDialog() (+6 more)

### Community 11 - "cn"
Cohesion: 0.06
Nodes (44): AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader(), AlertDialogMedia() (+36 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 14 - "order-detail.tsx"
Cohesion: 0.07
Nodes (35): metadata, metadata, metadata, RPC_ERROR_MESSAGES, RpcError, RpcResult, getReceipt(), messageFor() (+27 more)

### Community 15 - "auth/actions.ts"
Cohesion: 0.17
Nodes (13): Field(), FormDialog(), ActionResult, IDLE, getAdminClient(), createStaffUser(), createUserSchema, passwordSchema (+5 more)

### Community 16 - "guards.ts"
Cohesion: 0.11
Nodes (17): UsuariosPage(), AdminLayout(), LoginPage(), CajaLayout(), MeseroLayout(), RootPage(), PrintLayout(), AppHeader() (+9 more)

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

### Community 36 - "salones/page.tsx"
Cohesion: 0.23
Nodes (12): metadata, SalonesPage(), BulkTablesDialog(), CreateRoomDialog(), CreateTableDialog(), EditRoomDialog(), EditTableDialog(), ToggleActive() (+4 more)

### Community 37 - "db.types.ts"
Cohesion: 0.18
Nodes (10): CompositeTypes, Constants, Database, DatabaseWithoutInternals, DefaultSchema, Enums, Json, Tables (+2 more)

## Knowledge Gaps
- **245 isolated node(s):** `[email, password]`, `jar`, `supabase`, `metadata`, `metadata` (+240 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `getBrowserClient`, `menu-picker-view.tsx`, `arqueo-panel.tsx`, `table-map.tsx`, `order-detail.tsx`, `guards.ts`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Why does `Button()` connect `menu-picker-view.tsx` to `getBrowserClient`, `salones/page.tsx`, `arqueo-panel.tsx`, `table-map.tsx`, `menu/components/dialogs.tsx`, `cn`, `order-detail.tsx`, `auth/actions.ts`, `guards.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Why does `getBrowserClient()` connect `getBrowserClient` to `menu-picker-view.tsx`, `arqueo-panel.tsx`, `table-map.tsx`, `cn`, `order-detail.tsx`, `guards.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **What connects `[email, password]`, `jar`, `supabase` to the rest of the system?**
  _245 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.046511627906976744 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Should `getBrowserClient` be split into smaller, more focused modules?**
  _Cohesion score 0.05688215880411571 - nodes in this community are weakly interconnected._