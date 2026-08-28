"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { ActionBar, Aviso, PageHead, Pildora, Volver } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { Icono } from "@/components/ui/icon";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatMoney } from "@/lib/money";
import { db } from "@/modules/offline/db";
import { useOffline } from "@/modules/offline/offline-provider";
import { releaseTable } from "@/modules/salones-mesas/release";

import {
  changeQty,
  draftTotal,
  sendDraft,
  setItemNote,
  setOrderNote,
  syncOrderFromServer,
} from "../drafts";
import { NoteDialog } from "./note-dialog";
import { OrderNoteDialog } from "./order-note-dialog";

/**
 * El pedido de una mesa, con forma de TICKET.
 *
 * La forma no es un adorno: un pedido es literalmente un tiquete, y darle la silueta que
 * cualquiera reconoce —cabecera, línea perforada, detalle, total al pie— hace que se lea
 * sin instrucciones. La cabecera responde "qué mesa y en qué estado"; el detalle,
 * "qué se pidió". Son dos preguntas distintas y la perforación las separa.
 *
 * Se renderiza desde IndexedDB, nunca desde una respuesta de red. Por eso no hay
 * spinners de carga: lo que el mesero escribió está en pantalla en el mismo momento en
 * que lo toca, con señal o sin ella.
 *
 * EL TOTAL VIVE EN LA BARRA DE ABAJO, no al final de la lista. Antes había que hacer
 * scroll hasta el fondo para saber cuánto lleva la mesa, que es justo la pregunta que
 * hace el cliente con el mesero de pie al lado suyo.
 */
export function OrderScreen({
  tableId,
  tableLabel,
  onAddItems,
  onBack,
}: {
  tableId: string;
  tableLabel: string;
  onAddItems: (orderId: string) => void;
  onBack: () => void;
}) {
  const { status } = useOffline();
  const [releasing, setReleasing] = useState(false);
  const [confirmRelease, setConfirmRelease] = useState(false);

  const draft = useLiveQuery(
    async () => {
      const drafts = await db.drafts.where("tableId").equals(tableId).toArray();
      return drafts.find((d) => !d.closed) ?? null;
    },
    [tableId],
    undefined,
  );

  const orderId = draft?.orderId;

  // Al entrar, se trae del servidor lo que Caja pudo haber agregado o anulado. Si no hay
  // señal no pasa nada: se sigue viendo el borrador local.
  useEffect(() => {
    if (orderId) void syncOrderFromServer(orderId);
  }, [orderId]);

  const cabecera = (
    <PageHead
      back={<Volver onClick={onBack}>Mis mesas</Volver>}
      title={`Mesa ${draft?.tableLabel ?? tableLabel}`}
      icono="pedido"
      meta={draft?.roomName}
      action={
        draft ? (
          <>
            <OrderNoteDialog
              tableLabel={draft.tableLabel}
              note={draft.note}
              onSave={(note) => setOrderNote(draft.orderId, note)}
            />
            <Button
              variant="destructive"
              size="sm"
              /* En celular los dos botones se parten la fila; desde `sm` vuelven a
                 su ancho natural. */
              className="h-11 flex-1 sm:flex-none"
              disabled={releasing || draft.items.length > 0}
              title={
                draft.items.length > 0
                  ? "Ya tiene platos pedidos: para soltarla, Caja tiene que anularlos primero."
                  : "Suelta la mesa y queda libre para cualquier mesero"
              }
              onClick={() => setConfirmRelease(true)}
            >
              <Icono nombre="eliminar" />
              {releasing ? "Soltando…" : "No era esta mesa"}
            </Button>
          </>
        ) : undefined
      }
    />
  );

  if (draft === undefined) {
    return (
      <>
        {cabecera}
        <Aviso icono="reloj">Abriendo la mesa…</Aviso>
      </>
    );
  }

  if (draft === null) {
    return (
      <>
        {cabecera}
        <Aviso
          icono="mesas"
          action={
            <Button onClick={onBack} variant="tonal">
              <Icono nombre="atras" tamano="0.8em" />
              Volver a las mesas
            </Button>
          }
        >
          Esta mesa ya no tiene un pedido abierto.
        </Aviso>
      </>
    );
  }

  const pending = draft.items.filter((item) => item.syncedAt === null);
  const sent = draft.items.filter((item) => item.syncedAt !== null);
  const total = draftTotal(draft);

  async function onRelease() {
    if (!draft) return;

    setReleasing(true);
    const result = await releaseTable(draft.tableId, draft.orderId);
    setReleasing(false);
    setConfirmRelease(false);

    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    toast.success(`Soltaste la mesa ${draft.tableLabel}. Ya está libre para cualquiera.`);
    onBack();
  }

  async function onSend() {
    if (!draft) return;
    const { queued } = await sendDraft(draft.orderId);

    // El mensaje cambia según haya señal, porque la expectativa del mesero es distinta:
    // con señal ya está en Caja; sin señal está guardado y va a salir solo.
    toast.success(
      queued
        ? status === "online"
          ? "Pedido enviado a Caja."
          : "Guardado. Se envía solo cuando vuelva la señal."
        : "No hay nada nuevo por enviar.",
    );
  }

  return (
    <>
      {cabecera}

      {/* ── EL TICKET ─────────────────────────────────────────────────────── */}
      <article className="ticket aparecer overflow-hidden">
        {/* Cabecera: qué mesa y en qué punto va. */}
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-4">
          <div className="flex min-w-0 flex-col">
            <span className="rotulo">{draft.roomName}</span>
            <span className="font-heading text-xl font-bold">Mesa {draft.tableLabel}</span>
          </div>

          {pending.length > 0 ? (
            <Pildora tono="marca" icono="enviar">
              {pending.length} sin enviar
            </Pildora>
          ) : sent.some((i) => i.printedAt !== null) ? (
            <Pildora tono="exito" icono="cocina">
              En cocina
            </Pildora>
          ) : sent.length > 0 ? (
            <Pildora tono="aviso" icono="reloj">
              En Caja
            </Pildora>
          ) : (
            <Pildora>Vacía</Pildora>
          )}
        </header>

        {draft.note ? (
          <p className="mx-5 mb-4 flex items-start gap-2.5 rounded-[var(--r-sm)] bg-[var(--marca-50)] px-4 py-3 text-sm">
            <span aria-hidden className="mt-0.5 shrink-0 text-[var(--marca-600)]">
              <Icono nombre="nota" tamano="1.05rem" />
            </span>
            <span>
              <span className="rotulo mr-2">Observación</span>
              {draft.note}
            </span>
          </p>
        ) : null}

        <div className="ticket-perforacion" />

        {/* Detalle: qué se pidió. */}
        <div className="flex flex-col gap-5 px-5 pt-5 pb-5">
          {draft.items.length === 0 ? (
            <button
              type="button"
              onClick={() => onAddItems(draft.orderId)}
              className="border-border hover:border-[var(--marca-400)] hover:bg-[var(--marca-50)] group flex w-full flex-col items-center gap-3 rounded-[var(--r-md)] border-2 border-dashed px-6 py-12 text-center transition-colors"
            >
              <span
                aria-hidden
                className="bg-[var(--marca-100)] text-[var(--marca-600)] group-hover:bg-[var(--marca-600)] flex size-16 items-center justify-center rounded-full transition-colors group-hover:text-white"
              >
                <Icono nombre="mas" tamano="2rem" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="font-heading text-base font-bold">Agregar el primer plato</span>
                <span className="text-muted-foreground text-sm">
                  Toca aquí o usa el botón de abajo para abrir la carta.
                </span>
              </span>
            </button>
          ) : null}

          {pending.length > 0 ? (
            <section className="flex flex-col gap-2">
              <h3 className="rotulo">Por enviar · {pending.length}</h3>

              <ul className="flex flex-col gap-2">
                {pending.map((item) => (
                  <li
                    key={item.id}
                    /* Borde discontinuo: dice "todavía no salió de este celular" sin
                       gastar un color, que aquí está reservado para el estado. */
                    className="border-border flex items-center gap-3 rounded-[var(--r-md)] border border-dashed p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{item.itemName}</p>
                      {item.variantName ? (
                        <p className="text-muted-foreground text-xs">{item.variantName}</p>
                      ) : null}
                      <p className="text-muted-foreground text-xs">
                        {formatMoney(item.unitPrice)} c/u
                      </p>
                      {item.note ? (
                        <p className="mt-1 text-xs font-medium text-[var(--marca-700)]">
                          “{item.note}”
                        </p>
                      ) : null}
                      <NoteDialog
                        itemName={item.itemName}
                        note={item.note}
                        triggerLabel={item.note ? "Cambiar nota" : "Nota"}
                        onSave={(note) => setItemNote(draft.orderId, item.id, note)}
                      />
                    </div>

                    {/*
                     * El contador: dos botones de 44px y la cifra en medio, todo dentro
                     * de una píldora hundida. Se toca de pie, con una mano y a veces con
                     * los dedos mojados.
                     *
                     * Cuando queda UNA unidad, el botón de restar cambia a la papelera:
                     * restar ahí no baja la cantidad, borra la línea, y eso hay que
                     * avisarlo ANTES de que pase.
                     */}
                    <div className="hundido flex shrink-0 items-center gap-0.5 p-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-card size-10 rounded-full"
                        onClick={() => void changeQty(draft.orderId, item.id, item.qty - 1)}
                      >
                        <Icono
                          nombre={item.qty === 1 ? "eliminar" : "menos"}
                          titulo={item.qty === 1 ? "Quitar el plato" : "Quitar uno"}
                        />
                      </Button>
                      <span className="cifra w-7 text-center text-base">{item.qty}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-card size-10 rounded-full"
                        onClick={() => void changeQty(draft.orderId, item.id, item.qty + 1)}
                      >
                        <Icono nombre="mas" titulo="Agregar uno" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {sent.length > 0 ? (
            <section className="flex flex-col gap-1">
              <h3 className="rotulo">Ya en Caja · {sent.length}</h3>

              <ul className="flex flex-col">
                {sent.map((item) => (
                  <li
                    key={item.id}
                    className="border-border/60 flex items-baseline gap-3 border-b py-2.5 text-sm last:border-b-0"
                  >
                    <span className="cifra text-muted-foreground w-8 shrink-0">{item.qty}×</span>
                    <span className="min-w-0 flex-1">
                      <span className="font-medium">{item.itemName}</span>
                      {item.variantName ? (
                        <span className="text-muted-foreground"> · {item.variantName}</span>
                      ) : null}
                      {item.note ? (
                        <span className="text-muted-foreground block text-xs italic">
                          “{item.note}”
                        </span>
                      ) : null}
                    </span>
                    {item.printedAt ? (
                      <span
                        className="text-success shrink-0"
                        title="Ya está impresa: el papel está en Cocina"
                      >
                        <Icono nombre="cocina" titulo="En cocina" tamano="1rem" />
                      </span>
                    ) : null}
                    <span className="cifra shrink-0">
                      {formatMoney(item.unitPrice * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </article>

      <AlertDialog open={confirmRelease} onOpenChange={setConfirmRelease}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              ¿Soltar la mesa {draft.tableLabel} de {draft.roomName}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Queda libre para cualquier mesero. No pierdes nada: esta mesa no tiene platos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => void onRelease()}>Soltar mesa</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ActionBar>
        {/* El total pegado a los dos botones que lo mueven, no al final de la lista. */}
        <div className="flex items-baseline justify-between">
          <span className="rotulo">Total de la mesa</span>
          <span className="cifra-titular text-2xl">{formatMoney(total)}</span>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="lg"
            className="flex-1"
            onClick={() => onAddItems(draft.orderId)}
          >
            <Icono nombre="mas" />
            Agregar platos
          </Button>
          <Button
            size="lg"
            className="flex-1"
            disabled={pending.length === 0}
            onClick={() => void onSend()}
          >
            {/* La etiqueta explica por qué está apagado: "Enviar" en gris no dice nada. */}
            {pending.length > 0 ? (
              <>
                <Icono nombre="enviar" />
                Enviar ({pending.length})
              </>
            ) : (
              "Nada por enviar"
            )}
          </Button>
        </div>
      </ActionBar>
    </>
  );
}
