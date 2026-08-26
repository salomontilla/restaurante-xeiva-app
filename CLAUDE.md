# Contexto del proyecto — Plataforma Web para Restaurante

## Descripción general

Aplicación web para un restaurante (un solo local, no multi-tenant) ubicado en zona rural con WiFi local
de señal intermitente (afectada por viento). Permite a los meseros tomar pedidos desde su celular, que
llegan a Caja para imprimirse y enviarse a Cocina, y da a Caja y Admin control sobre mesas, ventas y menú.

## Roles y flujo principal

1. **Mesero** (celular, PWA): ve el listado de mesas, **toma él mismo cualquier mesa libre** (no se la
   asigna nadie), y toma el pedido. La mesa queda asignada a ese mesero mientras el pedido esté abierto,
   y se libera automáticamente al registrarse el pago. Cada mesero tiene su propio usuario, gestionado
   por el Admin. Un mesero **ve** todas las mesas activas (para responderle al cliente o ubicar a un
   compañero) pero **solo edita los pedidos de las mesas que él tomó**. El sistema NO registra quién
   ayudó a tomar nota; si otro mesero ayuda, el dueño de la mesa o Caja ingresa los platos.
2. **Caja**: recibe el pedido, lo imprime (impresora **térmica de 80mm** conectada por USB a la
   estación de Caja), y el ticket se lleva físicamente a Cocina. Caja ve un mapa en tiempo real de qué
   mesas están libres/ocupadas (Supabase Realtime). Desde el detalle de cada mesa puede seguir modificando
   el pedido (agregar platos, variantes) mientras la mesa está activa.
3. **Cocina**: NO tiene pantalla ni usuario en el sistema. Solo ve el papel impreso que le lleva Caja.
4. **Cierre de mesa / pago**: cuando el cliente paga, la mesa se libera y se genera un recibo (imprimible
   bajo demanda, no siempre se entrega). Métodos de pago: efectivo, transferencia, o mixto entre ambos
   (NO hay pago con tarjeta).
5. **Admin**: crea y administra salones del restaurante (ej. "Mango", "Frente"), y las mesas dentro de
   cada salón. Administra el menú (platos + catálogo de variantes). Administra usuarios de meseros.
   Tiene visibilidad de ventas/reportes.

## Reglas de negocio clave

- **Variantes de plato**: los platos del menú tienen precio fijo, pero existen variantes no estándar
  (medias porciones, porciones pequeñas) con precio más bajo. Se manejan mediante un **catálogo de
  variantes por plato**, predefinido por el Admin (nombre + precio fijo por variante), que el mesero
  selecciona al tomar el pedido. No se maneja como texto libre.
- **Sin inventario/stock en v1**: el restaurante compra la comida y calcula cantidades a mano cada fin
  de semana, de forma variable según temporada. No se requiere control de stock ahora. Posible fase
  futura: análisis de compras/consumo asistido por IA — NO implementar en v1, solo dejar el modelo de
  datos abierto a esa posibilidad si es sencillo hacerlo.
- **Conectividad intermitente**: el flujo de toma de pedidos del mesero debe tolerar cortes breves de
  señal — guardar el pedido localmente (IndexedDB u otro almacenamiento local) y reintentar el envío
  automáticamente cuando vuelve la conexión. Esto es un requisito crítico, no opcional.
- **Sin impuestos, propinas ni descuentos**: el total de un pedido es exactamente la suma de sus líneas.
  No se cobra IVA/INC, no se cobra servicio, no se aplican rebajas ni cortesías. Si esto cambiara, hay
  que documentarlo aquí antes de tocar el esquema (afecta pedidos y recibo).
- **Jornada y horario**: el restaurante abre **solo domingos y festivos** y **cierra a las 5:00 PM**.
  Una jornada nunca cruza la medianoche, así que el "día de venta" es simplemente la fecha del pedido
  (zona horaria `America/Bogota`). Los reportes se agrupan por jornada, no por calendario continuo.
- **Toma de mesa por el mesero**: las mesas libres están disponibles para cualquier mesero; el primero
  que la toma queda como dueño hasta que se registre el pago. Caja puede editar cualquier mesa
  activa sin importar quién la tomó (eso sigue siendo cierto **en la base**: las políticas RLS no
  cambian).
- **Cada rol entra solo a lo suyo**: `/mesero` es de meseros, `/caja` es de Caja y `/admin` es del
  Admin. Los guards de ruta ya no permiten el cruce — antes Caja podía entrar a `/mesero` para
  cubrir una mesa en hora pico y el Admin a `/caja` para probar. **Consecuencia a tener presente**:
  si Caja necesita tomar una mesa, hay que hacerlo desde el detalle de la mesa en `/caja`, y el
  Admin ya no puede probar el flujo de mesero sin crearse un usuario de mesero.
- **Adiciones e impresión por línea**: una mesa puede pedir más platos después de que Caja ya imprimió
  la comanda. El sistema marca qué líneas ya se imprimieron, de modo que la segunda impresión lleve a
  Cocina **solo lo nuevo** y no se prepare dos veces lo mismo.
- **División de cuentas (split)**: a veces los comensales de una misma mesa quieren pagar por separado.
  La división es **por platos** (cada quien paga lo que consumió), no por montos arbitrarios, y la hace
  **Caja al momento de cobrar** — el mesero siempre toma el pedido completo, sin separar. Caja crea las
  subcuentas necesarias sobre el pedido y arrastra cada línea a la subcuenta que corresponda. Cada
  subcuenta tiene su propio total, su propio pago (efectivo/transferencia/mixto) y su propio recibo.
  La mesa se libera cuando **todas** las subcuentas están pagadas. Un plato pertenece a una sola
  subcuenta; si dos personas comparten un plato, la línea se divide en dos líneas por cantidad.
- **Anulación de líneas**: el mesero puede eliminar libremente las líneas que **aún no se han impreso**.
  Una vez impresa (ya está en Cocina), solo **Caja** puede anularla: la línea deja de cobrarse pero queda
  registrada como anulada, con quién la anuló y cuándo, para saber qué comida se preparó y no se cobró.
- **Notas por línea**: cada línea del pedido admite una observación de texto libre (máx. 120
  caracteres) que se imprime destacada junto al plato en la comanda. La escriben el mesero o Caja
  **solo mientras la línea no se haya impreso**; una vez en Cocina la nota queda congelada, porque
  cambiarla no cambiaría el papel que el cocinero ya tiene en la mano. Un cambio de opinión después
  de impresa se resuelve anulando la línea y volviéndola a pedir. La nota NO afecta el precio —para
  eso están las variantes— y por eso aquí sí se permite texto libre. No se administra por catálogo:
  la interfaz ofrece atajos predefinidos que solo rellenan el campo, y siguen siendo editables
  (los atajos y el tope viven en `modules/pedidos/note-presets.ts`, compartidos por las dos
  pantallas que los usan).
- **La nota se escribe AL AGREGAR el plato**, en el panel de la carta, no después. Es donde
  ocurre de verdad: el cliente dice "pechuga sin queso" o "cámbieme la papa por patacón" en el
  mismo momento en que pide. Tenerla solo en la lista del pedido significaba agregar el plato,
  salir de la carta, buscarlo y ahí sí anotar — y con la mesa llena eso no pasa: el mesero se lo
  dice a la cocina de viva voz, que es justo lo que el sistema debía evitar. **El plato sin nota
  se sigue agregando de UN SOLO TOQUE**: la nota está detrás de un botón aparte en cada renglón,
  no en el camino de todos. Un plato con variantes elige porción y nota en la misma hoja.
- **Soltar una mesa tomada por error**: el mesero puede liberar una mesa suya **solo si está
  vacía** (`release_table`). Si ya tiene platos pedidos, el servidor responde
  `ORDER_HAS_ITEMS` y eso lo resuelve Caja cobrando o anulando: una mesa con comida no es un
  toque equivocado. Si había una cabecera de pedido sin líneas, se anula junto con la mesa.
  Exige conexión, por la misma razón que tomarla.
- **Observación del pedido**: además de la nota por línea, el pedido entero admite una
  observación (`orders.note`, máx. 200) que **sí se puede cambiar mientras la mesa siga
  abierta** — a diferencia de la nota de línea, que se congela al imprimirse. Sale en la
  comanda como nota de la mesa y la ve Caja al cobrar. Viaja en el mismo `submit_order` que
  las líneas: el outbox del mesero tiene **un solo tipo de operación** a propósito, y eso es
  lo que hace que reintentar en orden sea trivial. Un envío puede llevar cero platos y solo
  la nota.
- **Aviso a Caja de comanda pendiente**: cuando el contador de mesas por imprimir **sube**,
  el panel de Caja suena (WebAudio, dos tonos) y el título de la pestaña pasa a `(N) Caja ·
  Xeiva`. Suena al SUBIR y no por ser mayor que cero, porque el heartbeat refresca cada
  minuto y repetiría el pitido hasta que alguien bajara el volumen. **No se usa la
  Notification API**: pide un permiso que, negado una vez, no se puede volver a pedir sin
  entrar a la configuración del navegador — un aviso del que depende que la comida salga no
  puede quedar apagado por un clic accidental.
- **Recibo al cobrar**: al pagar la última cuenta la mesa se libera y se **ofrece** el recibo
  en pantalla; no se imprime solo (la mayoría no lo pide y el rollo cuesta) ni queda
  escondido (quien lo pide lo pide en ese segundo). Se puede reimprimir después mientras
  exista la venta.
- **Arqueo de caja**: al terminar la jornada, Caja cuadra el efectivo del cajón contra lo que el
  sistema esperaba. Reglas:
  - Se **abre** la caja registrando la **base** (fondo para vueltos) y se **cierra** contando el
    efectivo físico. El conteo **incluye la base**: se cuenta lo que hay en el cajón, no solo la venta.
  - Esperado = base + ventas en efectivo − retiros + ingresos. **Sí se saca plata del cajón durante
    la jornada** (pagarle a un proveedor, mandar por hielo), así que esos movimientos se registran
    con su motivo.
  - Solo se cuadra el **efectivo**. Las transferencias se listan con su referencia para poder
    puntearlas contra la app del banco, pero verificarlas es **opcional**: sin señal igual se cierra.
  - **Se puede cerrar con descuadre** — negarlo solo lograría que alguien invente el número. Si hay
    diferencia, la observación es obligatoria.
  - Un arqueo **no se reabre ni se recalcula**: es la foto de lo que se contó ese día. Si mañana se
    anula una línea, el descuadre de un arqueo ya cerrado no cambia. El Admin puede **corregir** un
    conteo mal tecleado una sola vez, con motivo, y queda el valor anterior.
  - Hay **una sola caja abierta a la vez**. Cobrar nunca se bloquea por el arqueo: si se cobra
    después de cerrado, ese pago queda señalado aparte y el arqueo no se toca.
  - La cuenta de Caja es **una sola compartida** en la estación, así que "quién abrió y cerró" no
    identifica a una persona concreta. Si algún día se quiere responsabilidad individual, hay que
    crear una cuenta por cajero (el Admin ya puede hacerlo).

## Stack técnico

- **Frontend**: Next.js (React). Vista de mesero implementada como PWA (offline-first para tolerar
  cortes de WiFi).
- **Backend/DB**: Supabase self-hosted (ya migrado desde Supabase Cloud). Usar:
  - Postgres con Row Level Security (RLS) para separar permisos por rol (mesero solo ve/edita sus mesas
    asignadas; caja ve todas las mesas activas; admin ve todo).
  - Supabase Auth para usuarios (mesero, caja, admin).
  - Supabase Realtime para el estado de mesas en vivo (vista de Caja).
- **Impresión**: desde el navegador en la estación de Caja (`window.print()` con una plantilla CSS de
  ticket). La impresora es **térmica de 80mm por USB**, instalada como impresora del sistema con
  driver ESC/POS genérico — no se requiere servicio de impresión aparte ni SDK del fabricante.
  El ancho de la plantilla es de **80mm (~48 caracteres por línea)**; el rollo se corta a lo
  largo del contenido, así que la comanda no desperdicia papel. **USB y no WiFi a propósito**: el
  WiFi del local se cae con el viento y la impresión no puede depender de eso.
- **Deploy**: Next.js se despliega en el mismo servidor donde corre el Supabase self-hosted (reverse
  proxy tipo Nginx/Caddy delante de ambos servicios).

## Módulos del sistema

1. Auth & usuarios (login, gestión de cuentas de meseros por el admin)
2. Salones y mesas (CRUD de salones, mesas por salón, estado libre/ocupada)
3. Menú (platos, precios, catálogo de variantes por plato)
4. Pedidos/comandas (creación desde mesero, edición desde caja, estados: pendiente → impreso/enviado →
   en mesa → cerrado)
5. Pagos/cierre de mesa (división de cuentas por platos desde Caja, registrar pago
   efectivo/transferencia/mixto por subcuenta, generar recibo, liberar mesa)
6. Ventas/reportes (vista admin: ventas históricas por día, por salón, etc.)
7. (Futuro, no v1) Análisis de compras/consumo con IA

## Diseño y marca

- **Tipografía**: Montserrat (`next/font/google`, variable `--font-montserrat`), aplicada a
  `--font-sans` y `--font-heading` en `app/globals.css`. Cifras en `tabular-nums` para que los
  totales no bailen. Las vistas de impresión fuerzan una estrecha del sistema: Montserrat es
  ancha y en la comanda gasta papel.
- **Paleta**: derivada del logo (`public/xeiva logo v1.ico`) — rojo del wordmark, verde del
  árbol, café del tronco. Los valores crudos no pasan contraste con texto blanco, así que se
  bajó la luminosidad conservando tono y croma. **Todo par fondo/texto está verificado contra
  WCAG AA (≥4.5:1); si se toca un token hay que volver a verificarlo**, igual que la paleta de
  visualización de datos.
- **El rojo del logo es `--primary`**, por decisión del dueño: es el color de la marca y manda
  en la interfaz — encabezado, mesas ocupadas, estados de selección.
- **Los botones de confirmar son VERDES, no rojos.** El rojo ya tiene dos trabajos (identidad
  y peligro) y un tercero lo rompe: si "Enviar el pedido" y "Anular el plato" son los dos
  rojos, el mesero que trabaja de pie y con prisa aprende a tocar el rojo sin leerlo. Verde =
  avanzar, rojo = detenerse es el reparto que la gente ya trae del semáforo. En la práctica:
  - `variant="default"` → verde. Enviar, Guardar, Cobrar, Entrar, Imprimir.
  - `variant="destructive"` → rojo (`#a40042`), **siempre en tinte con borde**, nunca sólido.
  - `variant="brand"` → rojo sólido, solo para identidad. No para confirmar ni destruir.
- **Estados de mesa**: viven en `modules/salones-mesas/table-state.ts`, no en cada componente.
  `libre` → verde (`--success`), `ocupada` → rojo (`--primary`), `por-imprimir` → ámbar
  (`--warning`) con anillo. El orden de prioridad importa: una mesa con líneas sin imprimir se
  pinta ámbar aunque también esté ocupada, porque es la única que le pide una acción a alguien.
- **Salones**: cada salón recibe un color estable derivado de su id (`roomAccent`) aplicado en
  cuatro puntos —barra sólida de encabezado (pegada al hacer scroll), fondo tenue de la
  sección, borde del contenedor y **etiqueta dentro de cada mesa**. El problema que resuelve
  no es estético: "Mesa 3" existe en Mango y en Frente, y con encabezados iguales la gente
  marcaba la del salón equivocado. La etiqueta en la mesa es la pieza que de verdad lo evita,
  porque está donde se toma la decisión. El color del salón **nunca** toca el estado de la
  mesa: los tonos evitan a propósito el verde, el rojo y el ámbar.
  El encabezado del salón **no es `sticky`**: lo fue y se veía mal, porque `overflow-hidden` en
  la sección lo convierte en su propio contenedor de recorte y el título se deslizaba por encima
  de las mesas. Los encabezados de app van en `z-30`, por encima de las barras `sticky top-14`
  de la carta.
- **Campos de dinero**: `components/ui/money-input.tsx`, nunca `<input type="number">`. Muestra
  `1.250.000` y envía `1250000` por un input oculto. Un cero de más en un arqueo es un
  descuadre inventado, y sin separadores nadie lo ve.
- **Objetivo táctil**: la vista de mesero lleva la clase `toque-comodo` en su layout, que sube
  todo control a 44px de alto. El mesero toma pedidos de pie y con una mano; Caja y Admin usan
  mouse en estación fija y no la necesitan.
- **Marca**: `components/layout/wordmark.tsx` es tipografía, no el logo. El único archivo de marca
  que existe es un `.ico` de 32×32, que sirve para la pestaña pero se deshace a mayor tamaño.
  **Pendiente**: un SVG o PNG grande del logo para el login, el encabezado y los íconos de la PWA
  (`public/icons/*` son hoy un placeholder: una "X" blanca sobre negro, no el logo).

## Convenciones del proyecto

- Código en TypeScript.
- Seguir la estructura de módulos de arriba como referencia para organizar carpetas (por dominio, no
  solo por tipo de archivo).
- Cualquier regla de negocio nueva o cambio de alcance debe reflejarse primero aquí en CLAUDE.md antes
  de implementarse, para que quede como fuente de verdad del proyecto.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
