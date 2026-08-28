"use client";

import { Icono } from "@/components/ui/icon";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

/**
 * Observación sobre la MESA entera, no sobre un plato.
 *
 * Existe aparte de `NoteDialog` porque son dos cosas distintas y confundirlas causa
 * problemas reales:
 *
 *   · Nota de LÍNEA  → "sin cebolla". Va impresa junto al plato, la lee el cocinero, y
 *                      se congela cuando sale el papel.
 *   · Nota de PEDIDO → "van a pagar por separado", "van a pedir más después". Sale en
 *                      la comanda como una nota de la mesa entera, se puede cambiar
 *                      mientras la mesa siga abierta, y también la ve Caja al cobrar.
 *
 * La diferencia práctica: si la instrucción es sobre UN plato, va en la línea de ese
 * plato, donde el cocinero la lee junto al plato. Aquí va lo que aplica a la mesa.
 */
const PRESETS = [
  "Pagan por separado",
  "Cliente frecuente",
  "Tienen afán",
  "Cumpleaños",
  "Mesa de niños",
  "Van a pedir más después",
];

/** Mismo tope que la nota de línea: `orders.note` no tiene por qué ser un ensayo. */
const MAX = 200;

export function OrderNoteDialog({
  tableLabel,
  note,
  onSave,
}: {
  tableLabel: string;
  note: string | null | undefined;
  onSave: (note: string | null) => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(note ?? "");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await onSave(value.trim() === "" ? null : value.trim().slice(0, MAX));
    setSaving(false);
    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // Al abrir se relee la nota vigente: pudo haberla cambiado Caja desde su lado.
        if (next) setValue(note ?? "");
        setOpen(next);
      }}
    >
      <DialogTrigger
        render={
          <Button variant="outline" size="sm" className="h-11 flex-1 gap-1.5 sm:flex-none">
            <Icono nombre="nota" />
            {note ? "Ver observación" : "Observación"}
          </Button>
        }
      />

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Observación · Mesa {tableLabel}</DialogTitle>
          <DialogDescription>
            Sale impresa en la comanda como nota de la mesa entera. Si es sobre UN plato en
            concreto, escríbelo en la nota de ese plato: ahí queda junto al plato en el papel.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setValue(preset)}
              className="hover:bg-accent h-9 rounded-full border px-3 text-sm"
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-1">
          <Textarea
            value={value}
            onChange={(event) => setValue(event.target.value)}
            maxLength={MAX}
            rows={3}
            placeholder="Escribe o toca un atajo…"
            autoFocus
          />
          <span className="text-muted-foreground self-end text-xs tabular-nums">
            {value.length}/{MAX}
          </span>
        </div>

        <DialogFooter>
          {note ? (
            <Button
              variant="ghost"
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                await onSave(null);
                setSaving(false);
                setValue("");
                setOpen(false);
              }}
            >
              Quitar
            </Button>
          ) : null}
          <Button onClick={() => void save()} disabled={saving}>
            {saving ? "Guardando…" : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
