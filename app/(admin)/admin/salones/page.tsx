import { setRoomActive } from "@/modules/salones-mesas/actions";
import { AdminNote, AdminPageHeader } from "@/modules/admin/components/page-header";
import { CreateRoomDialog } from "@/modules/salones-mesas/components/dialogs";
import { plural, RoomAdmin } from "@/modules/salones-mesas/components/room-admin";
import { ToggleActive } from "@/modules/salones-mesas/components/toggle-active";
import { listRoomsWithTables } from "@/modules/salones-mesas/queries";

export const metadata = { title: "Salones y mesas · Xeiva" };

export default async function SalonesPage() {
  const rooms = await listRoomsWithTables();

  const activos = rooms.filter((room) => room.is_active);
  const deBaja = rooms.filter((room) => !room.is_active);

  return (
    <div className="flex flex-col gap-10">
      <AdminPageHeader href="/admin/salones" action={<CreateRoomDialog />} />

      {rooms.length === 0 ? <EmptyState /> : null}

      {activos.map((room) => (
        <RoomAdmin key={room.id} room={room} />
      ))}

      {/*
       * Los salones de baja van AL FINAL y agrupados, no mezclados entre los activos.
       * Antes se pintaban en su sitio con `opacity-60`, lo que además bajaba el texto
       * secundario a ~2.7:1 de contraste: ilegible. La baja se comunica con el rótulo y
       * el borde punteado, no apagando los píxeles.
       */}
      {deBaja.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-muted-foreground text-[0.7rem] font-semibold tracking-[0.1em] uppercase">
            {plural(deBaja.length, "salón de baja", "salones de baja")}
          </h2>

          {/* UN bloque con filas divididas, no un bloque por fila: son ítems de la
              misma lista, y una caja para cada uno los presenta como temas aparte. */}
          <ul className="bg-card border-border divide-border flex flex-col divide-y overflow-hidden rounded-xl border">
            {deBaja.map((room) => (
              <li
                key={room.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-medium">{room.name}</span>
                  <span className="text-muted-foreground text-xs">
                    {plural(room.tables.length, "mesa", "mesas")} · no aparece a los meseros
                  </span>
                </div>
                <ToggleActive id={room.id} active={false} action={setRoomActive} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <AdminNote>
        Nada se borra: dar de baja oculta el salón o la mesa sin afectar los pedidos ya
        cobrados. Una mesa con un pedido abierto no se puede dar de baja.
      </AdminNote>
    </div>
  );
}

/** Primera vez: el restaurante no existe todavía para el sistema. */
function EmptyState() {
  return (
    <div className="border-border flex flex-col items-start gap-3 rounded-lg border border-dashed p-6">
      <div>
        <p className="font-medium">Empieza por un salón</p>
        <p className="text-muted-foreground mt-1 text-sm">
          Un salón es una zona del local —&ldquo;Mango&rdquo;, &ldquo;Frente&rdquo;— y
          dentro van sus mesas. Los meseros ven las mesas agrupadas así.
        </p>
      </div>
      <CreateRoomDialog />
    </div>
  );
}
