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
- **Cuánto lleva ocupada cada mesa.** Caja lo ve en cada ficha del mapa y el mesero en
  las suyas, junto a la cifra y con un reloj. Se cuenta desde `orders.opened_at` —el
  primer plato— y no desde que el mesero toca la mesa: entre lo uno y lo otro pasan
  segundos, y la segunda opción costaba una columna nueva.
  **Se mide contra la hora del SERVIDOR, no contra el reloj del navegador.** `v_table_map`
  devuelve `server_now` justamente para eso: restar una hora del servidor contra una del
  navegador produce duraciones inventadas si la estación de Caja está desajustada, y con
  un desfase grande salen negativas — una mesa de media hora mostraría «-3 h», que parece
  un programa roto. El cliente calcula el desfase una vez y lo aplica a todo
  (`modules/salones-mesas/tiempo-mesa.ts`). En el celular del mesero el desfase se guarda
  junto al caché, porque `serverNow` y `cachedAt` se leyeron en el mismo instante y su
  diferencia sigue valiendo por más viejo que sea el caché.
  **El tiempo NO se pinta de color.** La tentación es teñir de ámbar una mesa lenta, pero
  el ámbar ya significa "hay algo por imprimir" y el rojo "ocupada": un cuarto significado
  sobre los mismos tres tonos rompe el código de color de toda la app. La señal es el
  ícono de reloj y el número.
  Más de un día se dice en días ("2 días") y no en horas: la mesa que nadie cerró es una
  anomalía de operación, no una mesa larga, y debe leerse como algo que hay que revisar.
- **Tiempo de mesa en el informe: MEDIANA, nunca promedio.** No es preferencia
  estadística, son los datos: sobre los pedidos reales de la base el promedio da **1401
  minutos (23 horas)** y la mediana **2 minutos**, porque cuatro pedidos quedaron abiertos
  días enteros. Un promedio así no describe ninguna mesa: describe el olvido.
  Se acompaña del **percentil 90** —qué tan largas son las largas—, porque la mediana sola
  no lo cuenta.
  **Las mesas sin cerrar se cuentan aparte, no se esconden.** Salen del cálculo (con
  ellas dentro hasta el p90 se iba a 78 horas) pero tienen su propia cifra en pantalla:
  es un problema de operación que el dueño necesita ver, no ruido que haya que tapar.
  **El umbral son 6 horas y no es arbitrario**: el local cierra a las 5:00 PM y la jornada
  entera dura menos que eso, así que una mesa abierta más tiempo no es una comida larga.
  La cifra del rango es la **mediana de las medianas diarias**, no la de todos los pedidos
  juntos: la pregunta es "cómo es un domingo normal", y así una jornada de sesenta mesas
  no ahoga a una de ocho.
- **Sin turno abierto no se toman mesas.** `claim_table` exige que haya una sesión de caja
  abierta y devuelve `CAJA_CERRADA` si no la hay: el restaurante abre domingos y festivos,
  y un martes cualquiera nadie debe poder entrar a escoger mesas. **El candado va en TOMAR
  la mesa, no en enviar platos** — si bloqueara `submit_order`, Caja cerraría el arqueo a
  las 5:00 con dos mesas todavía comiendo y esa comida no se podría registrar; impedir el
  registro no la devuelve al plato, solo hace que se cobre mal. Lo que arrancó
  legítimamente termina en paz.
  **Solo aplica al mesero**: Caja y Admin conservan el paso, porque Caja necesita poder
  tocar una mesa para arreglar un enredo aunque el arqueo ya esté cerrado.
  El mesero lo ve ANTES de tocar: la pantalla consulta `caja_esta_abierta()` —un RPC que
  devuelve solo el booleano, porque `cash_sessions` está cerrada a caja y admin y sus
  montos no son asunto suyo— y muestra el aviso arriba. **Riesgo a tener presente**: si
  Caja olvida abrir el arqueo un domingo, nadie puede trabajar; por eso el mensaje nombra
  quién lo desbloquea y dónde.
- **Salón fijado del mesero**: cada mesero atiende casi siempre el mismo salón, y con
  tres o cuatro en pantalla el suyo puede quedar de tercero. Fijarlo lo sube al tope.
  Vive en `localStorage` del celular con la clave del mesero (`modules/pedidos/salon-fijado.ts`),
  no en la base: es una preferencia de ese aparato, no hay que sincronizarla y funciona
  sin señal. Se lee con `useSyncExternalStore` —`localStorage` es literalmente un almacén
  externo— para que el primer render ya traiga el valor y no haya parpadeo. Fijar uno
  **no reordena los demás**: el mesero también los reconoce por su posición.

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

**La regla que ordena todo: si un color no significa un estado, no va.**

Se llegó aquí después de probar lo contrario. El rojo del logo fue color principal y hacía
tres trabajos a la vez —marca, acción principal y peligro—; encima convivía con verde en los
botones, ámbar de aviso y seis acentos de salón. Nueve tonos, ninguno con un solo
significado, y el resultado era que ninguno se leía. Ahora:

- **La interfaz es NEUTRA.** `--primary` es un neutro profundo (`#28211e`), no un color.
  Botones, encabezados, chips de selección y controles no gastan color. Un relleno oscuro se
  lee como "esta es la acción" sin ambigüedad.
- **El color aparece solo para decir un estado**, y son tres: `--success` (mesa libre),
  `--warning` (algo por imprimir), `--occupied` (mesa ocupada). Más `--destructive` para
  anular, desplazado al carmín para no confundirse con "ocupada".
- **El rojo de la marca vive solo en el wordmark**, que es donde va el color de un logo. La
  variante `brand` de botón se eliminó a propósito.
- **Verde en un control solo donde confirmar es literalmente "salió bien"**: hoy únicamente
  el botón que sella la comanda como impresa (`variant="success"`).

**Interactivo vs informativo: cada uno tiene su firma, y ninguno usa la del otro.**
Vive en `lib/interactive.ts`.

| | Interactivo | Informativo |
|---|---|---|
| Hover | cambia de fondo | **no cambia** |
| Foco | anillo visible con separación | no recibe foco |
| Indicador | permanente si la superficie ENTERA es el objetivo | ninguno |

El diagnóstico fue simétrico, y por eso confundía tanto: **lo que no era interactivo lo
anunciaba, y lo que sí lo era se lo callaba.**
- `TableRow` se iluminaba al pasar el mouse, pero ninguna fila del admin es clicable.
  Un dato que reacciona como un botón es un dato que miente. El hover ahora es opcional
  (`interactive`), para la tabla que algún día sí navegue.
- El recuadro de una mesa —que abre un editor— no tenía anillo de foco. Con teclado no
  había forma de ver dónde estabas. Las mesas de Caja y del mesero tenían el mismo hueco.

**El indicador permanente importa por el táctil.** En un celular no hay hover ni cursor:
sin un ícono visible, una superficie que es toda ella el objetivo no tiene NINGUNA señal.
Por eso el recuadro de mesa lleva un lápiz tenue y las tarjetas de sección una flecha.

**Tres niveles de superficie, y un elemento nunca repite el tratamiento de su bloque.**

| Nivel | Token | Qué es | Tratamiento |
|---|---|---|---|
| 0 · página | `--workspace` | El suelo. Solo lo pisan bloques. | Fondo cálido, sin borde |
| 1 · bloque | `--card` | Contiene un tema. | Blanco + borde de 1px + radio |
| 2 · elemento | `--sunken` | Vive **dentro** de un bloque. | Hundido, **sin borde** |

La regla del nivel 2 es la que hace que todo funcione: si un elemento lleva el mismo borde
de un píxel y el mismo radio que su bloque, no se lee "dentro" sino "al lado". Por eso la
pantalla parecía una lista plana de cajas iguales por más que se ajustara el color — el
recuadro de una mesa, la tarjeta de una cifra y el bloque que las contenía eran el mismo
objeto visual.

Dos consecuencias prácticas:
- **Una lista es UN bloque con filas divididas**, no un bloque por fila. Los salones de baja
  eran una caja cada uno, lo que los presentaba como temas aparte en vez de como ítems de
  la misma lista. Lo mismo la fila de cifras (`StatRow`).
- **Una tabla no va dentro de una `Card`**: `Table` ya trae borde y esquinas propias, y
  envolverla dibuja un segundo contenedor alrededor del primero.

**Profundidad en el admin: `--workspace`.** La página era `--background` (#fefdfc) y las
tarjetas `--card` (#ffffff) — dos blancos que no se distinguen, así que nada se separaba de
nada por más borde de un píxel que se pusiera. El `<main>` del admin va sobre `bg-workspace`,
un paso completo más oscuro, y con eso **cada tarjeta blanca se levanta sola**, sin sombras.
En mesero y Caja no aplica: esas pantallas son casi a sangre y no tienen tarjetas que
levantar.

**La excepción: el panel de Admin.** La regla de arriba se escribió para mesero y Caja,
donde leer mal un color cuesta comida. El admin es otro contexto —nadie lee estados de mesa
ahí— y el color hace un trabajo distinto y legítimo: **decir en qué sección estás**. Cada
sección tiene su acento (`modules/admin/sections.ts`), verificado para no confundirse con
los tonos de estado: el más cercano queda a 48° del verde de "libre", y cada uno da ≥5:1
sobre su propio tinte.
El acento aparece en **tres sitios y nada más**: la banda del encabezado de la página, la
tarjeta de esa sección en la portada, y la sección activa de la navegación. Botones,
controles y contenido siguen sobre superficie neutra — si se empieza a pintar todo con él,
vuelve la colcha de retazos.
Estuvo confinado a un recuadro de 44px y no servía: técnicamente presente, visualmente
inexistente en una pantalla de 1440px. Como banda por fin hace su trabajo. Texto sobre el
tinte verificado: título ≥15.5:1, descripción ≥4.8:1.
Y el color no viaja solo: la sección activa lleva además subrayado y `aria-current`.

**El color nunca es el único canal.** Los tres estados quedan casi a la misma luminosidad
(1.02–1.16:1 entre sí), así que para alguien con daltonismo son el mismo gris. Por eso toda
mesa pinta **siempre** `TABLE_STATE_LABEL` con letras. Si alguien quita esas etiquetas, la
pantalla deja de ser accesible — no es decoración.

**Minimalismo:**
- Bordes de **un píxel** y muy tenues. Nada de `border-2`, anillos ni sombras en la interfaz.
  La jerarquía la hacen el espacio y la tipografía. **Excepción: las plantillas de impresión**
  (`kitchen-ticket.tsx`, `receipt.tsx`) sí llevan trazo grueso — en papel térmico es lo que
  las hace legibles.
- Las mesas usan un lavado al 8% (`--*-surface`) en vez de color pleno o pastel. Se probaron
  los dos: el pleno cansa en una pantalla que se mira toda la jornada, y el pastel seguía
  siendo mucho color junto a los botones de color. Con la interfaz neutra el lavado basta,
  porque no compite con nada.
- Los salones **ya no llevan color propio**. Tuvieron seis acentos y eso resolvió el problema
  real —marcar la mesa del salón equivocado— pero a costa de seis tonos más. Lo que de verdad
  evita el error es el **nombre del salón dentro de cada mesa**, donde se toma la decisión, y
  eso se conserva. La separación entre salones la hacen el encabezado, una línea de un píxel
  y el espacio. Si no bastara, la vuelta barata es un punto de color junto al nombre en el
  encabezado —una señal, no cuatro—, no repintar las mesas.
**Gramática de acción: el peso de un control dice su CONSECUENCIA, no su estética.**

| Variante | Significado | Ejemplo |
|---|---|---|
| `default` | La acción que define la pantalla: crea o avanza. **Una** por pantalla o bloque. | "Nuevo salón", "Nueva cuenta" |
| `outline` | Acción real y frecuente, pero no la principal. | "Agregar mesa", "Nueva categoría" |
| `ghost` | Mantenimiento: poco frecuente, y su ausencia no bloquea nada. | "Editar", "Crear varias" |
| `destructive` | Quita algo del alcance de otros. | "Dar de baja", "Anular" |
| `selected` | **No es una acción**: dice qué está activo ahora. | Filtro de rango, chip de categoría |
| `success` | Solo donde confirmar es literalmente "salió bien". | Sellar la comanda |

El fallo que corrige: `Nuevo salón` (crea algo) y `Últimas 4` (un filtro seleccionado) se
pintaban **idénticos** —relleno oscuro— aunque uno actúa y el otro solo informa. Por eso
existe `selected`: relleno claro con borde marcado, nunca el relleno del primario. Lo mismo
pasaba con `ToggleActive`: "dar de baja" y "reactivar" salían las dos en `ghost`, así que
ocultar un salón a todos los meseros se veía como abrir un formulario.

Si una pantalla necesita dos botones `default`, uno de los dos no es la acción principal.

- **El botón relleno lleva borde propio**, y no es decoración: varios se ven deshabilitados en
  su estado normal ("Enviar" sin nada pendiente) y un relleno atenuado sin borde sobre blanco
  se lee como un hueco. Por lo mismo, **un botón deshabilitado dice por qué lo está** en su
  etiqueta ("Nada por enviar"), no se queda con el texto de la acción en gris.

**Navegación del admin**: debajo de `md` es un desplegable de ancho fijo, no una fila con
scroll. La fila comprimida perdía "Ventas" al angostar la pantalla y no daba ninguna señal
de que hubiera más — un scroll horizontal que no se ve es un menú roto.

**Páginas del admin**: todas usan `AdminPageHeader` (ícono de la sección, título, una
línea, acción principal a la derecha). El título y la descripción salen de
`ADMIN_SECTIONS`, no se escriben en cada página — antes el mismo sitio se llamaba "Meseros"
en la portada y "Personal" en su propia página.
Las reglas de negocio largas van en `AdminNote` **al pie**, no bajo el `<h1>`. "Nada se
borra: dar de baja oculta el salón…" es información valiosa pero no es el titular de la
pantalla; puesta arriba, era lo primero que se leía cada vez aunque solo importe la primera.

**Gráficos** (`modules/ventas/components/charts.tsx`): **Recharts 3**, envuelto en
`components/ui/chart.tsx` (el `chart` de shadcn). Se hicieron a mano primero y se cambiaron
por decisión del dueño: a mano funcionaban, pero se les notaba —sin escala real, sin ejes de
verdad y con las etiquetas peleándose el espacio—, que es justo la parte que sale mal sin
librería. `ChartContainer` traduce un `ChartConfig` a variables CSS `--color-<clave>`, así
que los colores siguen saliendo de la paleta validada y no quedan sueltos en cada gráfico.

**Lo que NO usa Recharts vive en `figures.tsx`** (`StatTile`, `PaymentSplit`), y es a
propósito: `charts.tsx` es `"use client"` desde que usa la librería, y la portada del admin
solo pinta tres números — importarlos de ahí le traería ~100 KB al navegador sin dibujar un
solo gráfico. `PaymentSplit` además seguiría siendo un error con librería: dos valores que
suman 100% no son un gráfico, son una barra y dos cifras.

Reglas que no son de gusto:
- **La paleta de series está SEPARADA de la de estado.** Verde/ámbar/rojo significan
  "mesa libre / por imprimir / ocupada"; una barra verde se leería como estado y no como
  dato. Las series son azul (`#2d6a9f`) y naranja (`#d97b2b`), que no dicen nada en el
  resto de la app.
- **La paleta se valida con script, no a ojo**: `node scripts/validate_palette.js
  "#2d6a9f,#d97b2b" --mode light` (skill `dataviz`). Comprueba banda de luminosidad, piso
  de croma, separación CVD y contraste. Un candidato más apagado (`#31688f`) falló el
  piso de croma —"se lee gris"— y eso no se ve mirando.
- **Barras y no líneas para las jornadas**: el local abre domingos y festivos, así que
  una línea dibujaría una pendiente atravesando cinco días cerrados, insinuando ventas
  que nunca existieron.
- **Nunca dos ejes Y**, nunca arcoíris para magnitud, nunca un número sobre cada barra
  (solo el máximo lleva etiqueta directa), y **todo gráfico tiene su tabla equivalente**:
  el tooltip enriquece, nunca es la única forma de leer un valor.
- **`.cifra` es tabular y `.cifra-titular` proporcional.** Tabular donde los números se
  alinean en vertical (columnas, ejes); proporcional en el número grande y solo, porque
  a tamaño display el ancho fijo separa los dígitos y "121" se ve suelto. El `html` de
  esta app fuerza tabulares, así que el titular lo desactiva a mano.

**Tablas**: el encabezado va recesivo —gris, pequeño, en versalitas— porque lo que hay
que leer son las cifras, no los rótulos. Un encabezado en negro compite con los números y
la vista rebota entre los dos.

**Tipografía**: Montserrat (`next/font/google`, variable `--font-montserrat`), aplicada a
`--font-sans` y `--font-heading`. Cifras en `tabular-nums` para que los totales no bailen. Las
vistas de impresión fuerzan una estrecha del sistema: Montserrat es ancha y en la comanda
gasta papel.

**Campos de dinero**: `components/ui/money-input.tsx`, nunca `<input type="number">`. Muestra
`1.250.000` y envía `1250000` por un input oculto. Un cero de más en un arqueo es un descuadre
inventado, y sin separadores nadie lo ve.

**Objetivo táctil**: la vista de mesero lleva `toque-comodo` en su layout, que sube todo
control a 44px. El mesero toma pedidos de pie y con una mano; Caja y Admin usan mouse.

**Contraste**: todo par fondo/texto está verificado contra WCAG AA (≥4.5:1). **Si se toca un
token hay que volver a verificarlo**, igual que la paleta de visualización de datos.

**Pendiente**: `components/layout/wordmark.tsx` es tipografía, no el logo. El único archivo de
marca es un `.ico` de 32×32, que sirve para la pestaña pero se deshace a mayor tamaño. Falta
un SVG o PNG grande para el login, el encabezado y los íconos de la PWA (`public/icons/*` son
hoy un placeholder: una "X" blanca sobre negro).

## Trampas conocidas

- **El service worker NO se registra en desarrollo**, y hay que dejarlo así.
  `lib/service-worker.ts` cachea `/_next/static/` con estrategia **cache-first**, apoyado en
  que esos nombres llevan hash de contenido. Eso es cierto en el build de producción y
  **falso en Turbopack dev**, donde el nombre sale de la ruta del módulo
  (`[root-of-the-server]__1v8k1jc._.css`) y **no cambia al editar**. Registrado en desarrollo,
  el worker congela el CSS y el JS de la primera visita y los sirve indefinidamente,
  ignorando el `Cache-Control: no-cache` del servidor.
  Los síntomas no se parecen a un problema de caché, que es lo que lo hace difícil de
  diagnosticar: colores del tema que no aparecen, botones sin fondo, cambios de layout que
  «vuelven» solos, y elementos interactivos que no se pintan (HTML nuevo desde la red contra
  JS viejo desde el worker = desajuste de hidratación).
  Además el `scope` es `"/"`: aunque solo se monte en `/mesero`, una vez instalado controla
  **todo el sitio**, incluidos `/login`, `/caja` y `/admin`.
  Dejar de registrarlo NO basta: un worker ya instalado sobrevive a que el código deje de
  registrarlo. Y desinstalarlo desde un componente tampoco basta, por un **círculo vicioso**
  que costó una sesión entera de depuración:

  1. hay un worker instalado (basta con haber abierto una vez un build de producción),
  2. sirve JS y CSS viejos desde su caché, ignorando el `no-cache` del servidor,
  3. el código que desinstala el worker vive en un chunk de JS…
  4. …que el propio worker sirve desde su caché vieja, así que **nunca se ejecuta**.

  Por eso el desinstalador va **inline en el HTML** (`app/layout.tsx`), que el worker sirve
  con `networkFirst` y por tanto siempre llega fresco. `process.env.NODE_ENV` se sustituye
  en build, así que en producción no se emite ni un byte — verificado: 0 archivos `.js` de
  producción lo contienen. `ServiceWorkerRegistrar` conserva su propia limpieza como segunda
  red, pero la que rompe el círculo es la del HTML.
- **`<Button render={<Link />}>` necesita `nativeButton: false`.** Base UI asume que el
  `render` produce un `<button>` de verdad; si sale un `<a>`, pierde la semántica nativa —no
  envía formularios, no responde a la barra espaciadora, y **`disabled` no lo deshabilita**.
  El síntoma peligroso no es el aviso en consola sino el silencioso: un botón "Cobrar"
  deshabilitado que igual navega, porque Base UI solo bloquea el clic con `preventDefault`
  cuando sabe que está tratando con un no-botón.
  Se resuelve **una sola vez** en `components/ui/button.tsx`, que deduce el valor a partir
  del `render` (hay nueve usos con `Link`; nueve `nativeButton={false}` repetidos serían uno
  olvidado en el décimo). Lo que venga por props siempre manda sobre la deducción: si algún
  día se pasa un componente propio que sí pinta un `<button>`, hay que declararlo explícito.

- **Una clase de Tailwind NUNCA va pegada a una interpolación.** El escáner extrae
  candidatos del TEXTO del fuente; no evalúa código. Esto:
  ```ts
  return `border-occupied/30 bg-occupied-surface${hover}`;  // ← MAL
  ```
  no deja `bg-occupied-surface` como palabra suelta y **la utilidad no se genera**. El
  token sigue en `:root`, así que no hay error de compilación, ni aviso de ESLint, ni nada
  en consola: la mesa simplemente sale sin fondo.
  Pasó de verdad y costó varias sesiones, porque el síntoma —"no veo los cambios"— apunta
  a caché o al service worker, no a esto. Peor: sus hermanas `bg-success-surface` y
  `bg-warning-surface` sí funcionaban, **de casualidad**, porque aparecían sueltas en otro
  archivo. Un fallo que afecta a una de tres es el más difícil de leer.
  La forma correcta es un arreglo de literales completos:
  ```ts
  return ["border-occupied/30", "bg-occupied-surface", hover].filter(Boolean).join(" ");
  ```
  `pnpm check:tailwind` (`scripts/check-tailwind-classes.mjs`) revisa todo el proyecto y
  falla si aparece el patrón. Vale la pena correrlo cuando un estilo "no aparece".

- **Los gráficos necesitan `viz-root` en el contenedor.** Los colores de serie viven en
  esa clase, no en `:root`. Sin ella, `var(--viz-series-1)` no resuelve, el relleno queda
  inválido y **las barras se dibujan invisibles**: ejes, rejilla y etiquetas aparecen, los
  datos no. Es de los fallos más difíciles de leer porque el gráfico parece "vacío", que es
  lo mismo que se ve cuando de verdad no hay datos.
- **Los gráficos van con `isAnimationActive={false}`.** Recharts anima las barras creciendo
  desde cero en cada carga. El admin se abre dentro de una tarea, no para ver una animación,
  y además retrasa la lectura del dato. (De paso: si alguna vez una captura sale con el área
  del gráfico vacía, puede ser solo que se tomó a mitad de la animación.)

- **`pnpm gen:types` truncaba `lib/db.types.ts` al fallar.** `cmd > archivo` vacía el
  archivo ANTES de ejecutar el comando, así que un error de conexión dejaba el archivo de
  tipos en cero bytes y el proyecto entero sin compilar — con un error que no menciona
  para nada la base de datos. Ahora escribe a un temporal y solo reemplaza si el comando
  salió bien.

- **El borrador local no es la única verdad sobre una mesa.** La ficha del mesero decía
  "Vacía" debajo de un total de $64.000: `progresoDelPedido` solo miraba el borrador de
  IndexedDB, y en un celular recién estrenado ese borrador no existe aunque el servidor sí
  tenga el pedido. Ahora `CachedTable` trae `openOrderItemsCount` de la vista y se usa
  cuando no hay borrador local. **Regla general**: al pintar el estado de una mesa hay dos
  fuentes —lo que este celular escribió y lo que el servidor sabe— y ninguna de las dos
  cuenta la historia sola.

- **Toda migración tiene que poder correr sobre una base que YA la tiene aplicada.**
  `create view public.v_table_time_daily` sin más falló con `relation already exists` al
  correr `db:push`. El problema no es que la vista existiera —eso es normal en un entorno
  donde ya se probó— sino que el SQL no lo tolera. Se usa `create or replace function` /
  `drop … if exists` + `create view`. (Para vistas, `create or replace view` NO basta:
  exige que la lista de columnas sea idéntica, así que se rompe al agregar una columna.)
  **Aplicar las migraciones a mano con `psql -f` no las registra** en
  `supabase_migrations.schema_migrations`, así que `db:push` las reintenta después. Si se
  aplica una a mano, hay que correr `db:push` igual para que quede registrada.
  `pnpm test:migraciones` crea una base desechable y las aplica TODAS en orden. Es la
  única forma de detectar esto: sobre la base de desarrollo los objetos ya existen y un
  orden equivocado o una dependencia que falta pasan desapercibidos.
  Ojo con la prueba: una base "vacía" **de Supabase** no es una base vacía de Postgres —
  ya trae el esquema `auth`, los roles y la publicación `supabase_realtime`. Eso vive en
  `supabase/tests/esqueleto_supabase.sql`; sin él la prueba mide el andamio, no las
  migraciones.

- **Antes de perseguir un bug visual, comprobar qué llega de verdad al navegador.** El orden
  que funcionó: `pnpm build` y revisar el CSS emitido → `curl` a la página y mirar las clases
  del HTML → `curl` al `.css` enlazado y buscar el token. Si el servidor manda lo correcto y
  la pantalla no lo muestra, el problema está entre los dos: service worker o caché.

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
