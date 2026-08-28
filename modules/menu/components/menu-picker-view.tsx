"use client";

import { MessageSquarePlus, Search, X } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { addPreset, cleanNote, NOTE_MAX, NOTE_PRESETS } from "@/modules/pedidos/note-presets";

import type { MenuCategoryOption, MenuItemOption, MenuPick, MenuVariantOption } from "../types";

/**
 * Selector de platos y variantes. Lo usan el mesero y Caja.
 *
 * No sabe de dónde salió la carta ni qué se hace con lo elegido: recibe los datos y
 * avisa por `onPick`. El mesero lo envuelve escribiendo en IndexedDB; Caja lo envuelve
 * llamando a `submit_order` directamente.
 *
 * LA OBSERVACIÓN SE PONE AQUÍ, al agregar el plato, y no después.
 *
 * Es donde ocurre de verdad: el cliente dice "pechuga sin queso" o "cámbieme la papa por
 * patacón" en el mismo momento en que pide el plato, no dos pantallas más adelante.
 * Antes había que agregar el plato, salir de la carta, buscarlo en la lista y ahí sí
 * ponerle la nota — y con la mesa llena eso no pasa: el mesero se lo dice a la cocina de
 * viva voz, que es justo lo que el sistema debía evitar.
 *
 * El equilibrio que cuida el diseño: el 90% de los platos no lleva nota y se agrega de UN
 * SOLO TOQUE. La nota está a un segundo toque en el botón del bordecito, no en el camino
 * de todos. Un plato con variantes ya abría hoja para elegir la porción; ahí la nota
 * viaja en la misma hoja, sin un paso extra.
 */
export function MenuPickerView({
  categories,
  items,
  onPick,
  footer,
  emptyMessage = "La carta está vacía.",
}: {
  categories: MenuCategoryOption[];
  items: MenuItemOption[];
  onPick: (pick: MenuPick) => void | Promise<void>;
  footer?: ReactNode;
  emptyMessage?: string;
}) {
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [detailFor, setDetailFor] = useState<MenuItemOption | null>(null);

  const trimmed = query.trim();

  const visible = useMemo(() => {
    const byCategory = categoryId
      ? items.filter((item) => item.category_id === categoryId)
      : items;

    if (trimmed === "") return byCategory;

    // Sin acentos y en minúscula: nadie escribe "Mojarra" con tilde en un celular.
    const needle = normalize(trimmed);

    return byCategory.filter((item) => {
      const haystack = [item.name, item.description ?? "", ...item.variants.map((v) => v.name)];
      return haystack.some((text) => normalize(text).includes(needle));
    });
  }, [items, categoryId, trimmed]);

  if (items.length === 0) {
    return <p className="text-muted-foreground p-4 text-sm">{emptyMessage}</p>;
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="bg-background sticky top-14 z-10 flex flex-col gap-2 border-b p-3">
        <div className="relative">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar plato…"
            aria-label="Buscar plato"
            autoComplete="off"
            className="h-11 pr-10 pl-9 text-base"
          />
          {query !== "" ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Borrar búsqueda"
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>

        {categories.length > 0 ? (
          <div className="flex gap-2 overflow-x-auto">
            <CategoryChip active={categoryId === null} onClick={() => setCategoryId(null)}>
              Todo
            </CategoryChip>
            {categories.map((category) => (
              <CategoryChip
                key={category.id}
                active={categoryId === category.id}
                onClick={() => setCategoryId(category.id)}
              >
                {category.name}
              </CategoryChip>
            ))}
          </div>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-start gap-2 p-4">
          <p className="text-muted-foreground text-sm">
            Ningún plato coincide con <strong className="text-foreground">{trimmed}</strong>.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setCategoryId(null);
            }}
          >
            Ver toda la carta
          </Button>
        </div>
      ) : null}

      <ul className="flex flex-col gap-2 p-4 pb-28">
        {visible.map((item) => (
          <li key={item.id} className="flex items-stretch gap-2">
            <button
              type="button"
              onClick={() =>
                // Con variantes hay que elegir porción sí o sí; sin ellas, un toque basta.
                item.variants.length > 0
                  ? setDetailFor(item)
                  : void onPick({ item, variant: null, unitPrice: item.base_price, note: null })
              }
              className="hover:bg-accent flex min-h-16 flex-1 items-center justify-between gap-3 rounded-lg border p-3 text-left"
            >
              <span className="min-w-0">
                <span className="block font-medium">{item.name}</span>
                {item.description ? (
                  <span className="text-muted-foreground block truncate text-xs">
                    {item.description}
                  </span>
                ) : null}
                {item.variants.length > 0 ? (
                  <span className="text-muted-foreground block text-xs">
                    {item.variants.length} porción(es) · toca para elegir
                  </span>
                ) : null}
              </span>
              <span className="shrink-0 font-medium tabular-nums">
                {formatMoney(item.base_price)}
              </span>
            </button>

            {/*
             * El atajo a la observación. Separado del botón principal para no meter un
             * paso extra en el plato que se pide tal cual, que son casi todos.
             */}
            <button
              type="button"
              onClick={() => setDetailFor(item)}
              aria-label={`Agregar ${item.name} con observación`}
              title="Agregar con observación"
              className="text-muted-foreground hover:border-primary hover:text-primary flex w-12 shrink-0 items-center justify-center rounded-lg border"
            >
              <MessageSquarePlus className="size-5" />
            </button>
          </li>
        ))}
      </ul>

      {footer}

      <ItemDetailDialog
        item={detailFor}
        onClose={() => setDetailFor(null)}
        onConfirm={async (pick) => {
          setDetailFor(null);
          await onPick(pick);
        }}
      />
    </div>
  );
}

/**
 * Elegir porción y escribir la observación, en una sola hoja.
 *
 * Van juntas porque son la misma decisión desde el punto de vista del mesero: "cómo
 * quiere el cliente este plato". Separarlas obligaría a dos hojas seguidas para pedir
 * media bandeja sin cebolla.
 */
function ItemDetailDialog({
  item,
  onClose,
  onConfirm,
}: {
  item: MenuItemOption | null;
  onClose: () => void;
  onConfirm: (pick: MenuPick) => void | Promise<void>;
}) {
  // `variantId === null` es la porción normal (el precio base), no "sin elegir".
  const [variantId, setVariantId] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const open = item !== null;
  const variant: MenuVariantOption | null =
    item?.variants.find((v) => v.id === variantId) ?? null;
  const unitPrice = variant?.price ?? item?.base_price ?? 0;

  function reset() {
    setVariantId(null);
    setNote("");
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          reset();
          onClose();
        }
      }}
    >
      <DialogContent className="flex max-h-[85vh] flex-col sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{item?.name}</DialogTitle>
          <DialogDescription>
            {item && item.variants.length > 0
              ? "Elige la porción y, si hace falta, escribe cómo la quiere el cliente."
              : "Escribe cómo quiere el cliente este plato."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
          {item && item.variants.length > 0 ? (
            <div className="flex flex-col gap-2">
              {/* La porción normal NO es una variante: es el precio base del plato. */}
              <PortionOption
                label="Porción normal"
                price={item.base_price}
                selected={variantId === null}
                onSelect={() => setVariantId(null)}
              />
              {item.variants.map((v) => (
                <PortionOption
                  key={v.id}
                  label={v.name}
                  price={v.price}
                  selected={variantId === v.id}
                  onSelect={() => setVariantId(v.id)}
                />
              ))}
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">Observación (opcional)</span>

            <div className="flex flex-wrap gap-1.5">
              {NOTE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setNote((current) => addPreset(current, preset))}
                  className="hover:bg-accent h-9 rounded-full border px-3 text-xs"
                >
                  {preset}
                </button>
              ))}
            </div>

            <Textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={NOTE_MAX}
              rows={2}
              placeholder="Ej. pechuga sin queso"
            />
            <span className="text-muted-foreground self-end text-xs tabular-nums">
              {note.length}/{NOTE_MAX}
            </span>
          </div>
        </div>

        <DialogFooter>
          <Button
            className="h-12 w-full justify-between text-base"
            onClick={() => {
              if (!item) return;
              const pick: MenuPick = { item, variant, unitPrice, note: cleanNote(note) };
              reset();
              void onConfirm(pick);
            }}
          >
            <span>Agregar</span>
            <span className="tabular-nums">{formatMoney(unitPrice)}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PortionOption({
  label,
  price,
  selected,
  onSelect,
}: {
  label: string;
  price: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "flex h-14 items-center justify-between rounded-lg border px-4 text-base",
        selected
          ? "border-foreground bg-accent font-semibold"
          : "hover:bg-accent",
      )}
    >
      <span>{label}</span>
      <span className="tabular-nums">{formatMoney(price)}</span>
    </button>
  );
}

function CategoryChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-10 shrink-0 rounded-full border px-4 text-sm font-medium",
        // Seleccionado, no principal: filtra la carta, no agrega nada.
        active
          ? "border-foreground/40 bg-accent text-foreground font-semibold"
          : "bg-background",
      )}
    >
      {children}
    </button>
  );
}

/** Minúsculas y sin acentos: "Mojarra" y "mojarra" tienen que encontrar lo mismo. */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}
