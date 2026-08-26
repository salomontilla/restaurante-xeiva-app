"use client";

import { MessageSquarePlus } from "lucide-react";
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

import { addPreset, cleanNote, NOTE_MAX, NOTE_PRESETS } from "../note-presets";

/**
 * Observación de una línea YA agregada ("sin cebolla", "término medio").
 *
 * El camino normal es ponerla al agregar el plato, en el panel de la carta
 * (`MenuPickerView`): es donde el cliente la dice. Este diálogo es para corregirla o
 * agregarla después, mientras la línea no se haya impreso.
 *
 * Los atajos y el tope viven en `note-presets.ts`, compartidos con ese panel: estaban
 * duplicados y se iban a separar.
 */
export function NoteDialog({
  itemName,
  note,
  onSave,
  triggerLabel,
}: {
  itemName: string;
  note: string | null;
  onSave: (note: string | null) => void | Promise<void>;
  triggerLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(note ?? "");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await onSave(cleanNote(value));
    setSaving(false);
    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setValue(note ?? "");
      }}
    >
      <DialogTrigger
        render={
          <Button variant={note ? "secondary" : "ghost"} size="sm" className="gap-1">
            <MessageSquarePlus className="size-4" />
            {triggerLabel ?? (note ? "Nota" : "")}
          </Button>
        }
      />

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Observación · {itemName}</DialogTitle>
          <DialogDescription>
            Se imprime destacada junto al plato en la comanda de Cocina.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2">
          {NOTE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setValue((current) => addPreset(current, preset))}
              className="hover:bg-accent h-10 rounded-full border px-3 text-sm"
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-1">
          <Textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            maxLength={NOTE_MAX}
            rows={3}
            placeholder="Escribe o toca un atajo…"
            autoFocus
          />
          <span className="text-muted-foreground self-end text-xs tabular-nums">
            {value.length}/{NOTE_MAX}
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
              Quitar nota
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
