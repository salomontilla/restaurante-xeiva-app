"use client";

import { Icono } from "@/components/ui/icon";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatMoney } from "@/lib/money";
import { MenuPickerView } from "@/modules/menu/components/menu-picker-view";
import type { MenuPick } from "@/modules/menu/types";
import { useMenuSnapshot } from "@/modules/menu/use-menu-snapshot";

import { addItemsToTable } from "../caja-actions";

/**
 * Agregar platos desde Caja.
 *
 * Los platos se acumulan en una lista y se mandan en UNA sola llamada al confirmar, en
 * vez de una llamada por plato. Con seis platos eso es una petición en lugar de seis, y
 * si algo falla no queda medio pedido a medias.
 */
export function AddItemsDialog({
  tableId,
  orderId,
  onDone,
}: {
  tableId: string;
  orderId: string | null;
  onDone: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [picks, setPicks] = useState<MenuPick[]>([]);
  const [sending, setSending] = useState(false);
  const { menu, error } = useMenuSnapshot(open);

  const total = picks.reduce((sum, pick) => sum + pick.unitPrice, 0);

  async function confirm() {
    setSending(true);
    const result = await addItemsToTable(tableId, orderId, picks);
    setSending(false);

    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    toast.success(`${picks.length} plato(s) agregados.`);
    setPicks([]);
    setOpen(false);
    onDone();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setPicks([]);
      }}
    >
      <DialogTrigger
        render={
          <Button variant="outline" className="h-12">
            <Icono nombre="mas" />
            Agregar platos
          </Button>
        }
      />

      <DialogContent className="flex max-h-[88vh] flex-col overflow-hidden sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Agregar platos</DialogTitle>
        </DialogHeader>

        {error ? (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        ) : null}

        {picks.length > 0 ? (
          <div className="hundido flex max-h-28 shrink-0 flex-wrap gap-1.5 overflow-y-auto p-2.5">
            {picks.map((pick, index) => (
              <span
                key={index}
                className="bg-card border-border flex max-w-full items-center gap-1.5 rounded-full border py-1 pr-1 pl-3 text-xs shadow-[var(--sombra-1)]"
              >
                <span className="min-w-0 truncate font-semibold">
                  {pick.item.name}
                  {pick.variant ? (
                    <span className="text-muted-foreground"> · {pick.variant.name}</span>
                  ) : null}
                  {/* La observación se ve aquí o no hay forma de revisarla antes de enviar. */}
                  {pick.note ? (
                    <span className="text-[var(--marca-700)]"> · {pick.note}</span>
                  ) : null}
                </span>
                <span className="cifra text-muted-foreground shrink-0">
                  {formatMoney(pick.unitPrice)}
                </span>
                <button
                  type="button"
                  onClick={() => setPicks((prev) => prev.filter((_, i) => i !== index))}
                  className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive flex size-6 shrink-0 items-center justify-center rounded-full transition-colors"
                >
                  <Icono nombre="cerrar" titulo={`Quitar ${pick.item.name}`} tamano="0.9em" />
                </button>
              </span>
            ))}
          </div>
        ) : null}

        <div className="min-h-0 flex-1 overflow-y-auto">
          {menu === null && !error ? (
            <p className="text-muted-foreground p-4 text-sm">Cargando carta…</p>
          ) : (
            <MenuPickerView
              categories={menu?.categories ?? []}
              items={menu?.items ?? []}
              onPick={(pick) => setPicks((prev) => [...prev, pick])}
              /* Dentro de una hoja no hay barra de aplicación encima: la búsqueda se
                 pega al borde de la hoja. */
              contexto="hoja"
            />
          )}
        </div>

        <div className="border-border flex shrink-0 items-center justify-between gap-3 border-t pt-4">
          <span className="flex flex-col">
            <span className="rotulo">Total a agregar</span>
            <span className="cifra-titular text-xl">{formatMoney(total)}</span>
          </span>
          <Button
            size="lg"
            disabled={picks.length === 0 || sending}
            onClick={() => void confirm()}
          >
            <Icono nombre="mas" />
            {sending ? "Agregando…" : picks.length > 0 ? `Agregar ${picks.length}` : "Agregar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
