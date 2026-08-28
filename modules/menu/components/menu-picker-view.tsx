"use client";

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
import { Icono, type NombreIcono } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { addPreset, cleanNote, NOTE_MAX, NOTE_PRESETS } from "@/modules/pedidos/note-presets";

import { iconoCategoria } from "../categoria-estilo";

import type { MenuCategoryOption, MenuItemOption, MenuPick, MenuVariantOption } from "../types";

/**
 * Selector de platos y variantes. Lo usan el mesero y Caja.
 *
 * No sabe de dónde salió la carta ni qué se hace con lo elegido: recibe los datos y avisa
 * por `onPick`. El mesero lo envuelve escribiendo en IndexedDB; Caja lo envuelve llamando
 * a `submit_order` directamente.
 *
 * LA CARTA SE VE COMO UNA CARTA. Cada plato es una tarjeta con su propio tinte pastel,
 * repartido por POSICIÓN y no por categoría: dos tarjetas vecinas nunca comparten tono,
 * así que la rejilla se lee como una rejilla y no como un muro. Los tintes NO significan
 * nada — el color con significado en esta app es solo el de estado de mesa.
 *
 * LA OBSERVACIÓN SE PONE AQUÍ, al agregar el plato, y no después.
 *
 * Es donde ocurre de verdad: el cliente dice "pechuga sin queso" en el mismo momento en
 * que pide el plato, no dos pantallas más adelante. Antes había que agregar el plato,
 * salir de la carta, buscarlo en la lista y ahí sí ponerle la nota — y con la mesa llena
 * eso no pasa: el mesero se lo dice a la cocina de viva voz, que es justo lo que el
 * sistema debía evitar.
 *
 * El equilibrio que cuida el diseño: el 90% de los platos no lleva nota y se agrega de UN
 * SOLO TOQUE en cualquier parte de la tarjeta. La nota está a un segundo toque en su
 * propio botón, no en el camino de todos.
 */

/** Seis tintes rotando por posición: dos vecinas nunca coinciden. */
const TINTES = ["tinte-1", "tinte-2", "tinte-3", "tinte-4", "tinte-5", "tinte-6"] as const;

export function MenuPickerView({
  categories,
  items,
  onPick,
  footer,
  emptyMessage = "La carta está vacía.",
  contexto = "pagina",
}: {
  categories: MenuCategoryOption[];
  items: MenuItemOption[];
  onPick: (pick: MenuPick) => void | Promise<void>;
  footer?: ReactNode;
  emptyMessage?: string;
  /**
   * Dónde vive esta carta.
   *
   * La barra de búsqueda se queda pegada arriba al hacer scroll, y "arriba" no es el
   * mismo sitio en los dos casos: en la pantalla del mesero hay una barra de aplicación
   * por encima, y dentro de la hoja de Caja no hay nada.
   */
  contexto?: "pagina" | "hoja";
}) {
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [detailFor, setDetailFor] = useState<MenuItemOption | null>(null);

  const trimmed = query.trim();
  const enPagina = contexto === "pagina";

  const visible = useMemo(() => {
    const byCategory = categoryId ? items.filter((item) => item.category_id === categoryId) : items;

    if (trimmed === "") return byCategory;

    // Sin acentos y en minúscula: nadie escribe "Mojarra" con tilde en un celular.
    const needle = normalize(trimmed);

    return byCategory.filter((item) => {
      const haystack = [item.name, item.description ?? "", ...item.variants.map((v) => v.name)];
      return haystack.some((text) => normalize(text).includes(needle));
    });
  }, [items, categoryId, trimmed]);

  if (items.length === 0) {
    return <p className="text-muted-foreground py-10 text-center text-sm">{emptyMessage}</p>;
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      {/*
       * La barra de búsqueda sangra hasta el borde (`-mx-*`) para que, al quedarse
       * pegada arriba, su fondo corte de lado a lado. Con márgenes se ve el contenido
       * pasando por los costados y se lee como un error de pintado.
       */}
      <div
        className={cn(
          "bg-card sticky z-20 flex flex-col gap-3",
          enPagina ? "-mx-5 px-5 pt-1 pb-3 sm:-mx-7 sm:px-7" : "-mx-5 px-5 pb-3",
        )}
        style={{ top: enPagina ? 0 : 0 }}
      >
        <div className="relative">
          <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 -translate-y-1/2">
            <Icono nombre="buscar" tamano="1.25rem" />
          </span>
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar plato…"
            aria-label="Buscar plato"
            autoComplete="off"
            className="h-12 pr-12 pl-12"
          />
          {query !== "" ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Borrar búsqueda"
              className="text-muted-foreground hover:bg-muted hover:text-foreground absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full transition-colors"
            >
              <Icono nombre="cerrar" />
            </button>
          ) : null}
        </div>

        {categories.length > 0 ? (
          <div className="hundido -mx-1 flex gap-1 overflow-x-auto p-1">
            <ChipCategoria activa={categoryId === null} onClick={() => setCategoryId(null)}>
              Todo
            </ChipCategoria>
            {categories.map((category) => (
              <ChipCategoria
                key={category.id}
                activa={categoryId === category.id}
                icono={iconoCategoria(category.name)}
                onClick={() => setCategoryId(category.id)}
              >
                {category.name}
              </ChipCategoria>
            ))}
          </div>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-10 text-center">
          <span
            aria-hidden
            className="bg-muted text-muted-foreground flex size-14 items-center justify-center rounded-full"
          >
            <Icono nombre="buscar" tamano="1.75rem" />
          </span>
          <p className="text-muted-foreground text-sm">
            Ningún plato coincide con <strong className="text-foreground">{trimmed}</strong>.
          </p>
          <Button
            variant="tonal"
            onClick={() => {
              setQuery("");
              setCategoryId(null);
            }}
          >
            Ver toda la carta
          </Button>
        </div>
      ) : (
        <ul className="rejilla-platos">
          {visible.map((item, i) => (
            <FichaPlato
              key={item.id}
              item={item}
              tinte={TINTES[i % TINTES.length]}
              onAgregar={() =>
                item.variants.length > 0
                  ? setDetailFor(item)
                  : void onPick({ item, variant: null, unitPrice: item.base_price, note: null })
              }
              onNota={() => setDetailFor(item)}
            />
          ))}
        </ul>
      )}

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
 * Un plato.
 *
 * TODA la tarjeta agrega; el botón redondo de la esquina es la misma acción, puesta
 * donde el pulgar la busca. Tener las dos no es redundancia: en un celular se toca el
 * botón, en la estación de Caja con mouse se hace clic en cualquier parte de la ficha.
 *
 * La nota es un botón APARTE y pequeño, porque el 90% de los platos no lleva ninguna.
 * Ponerla en el camino de todos costaría un toque en cada plato para ahorrar uno en el
 * de cada diez.
 */
function FichaPlato({
  item,
  tinte,
  onAgregar,
  onNota,
}: {
  item: MenuItemOption;
  tinte: string;
  onAgregar: () => void;
  onNota: () => void;
}) {
  const conVariantes = item.variants.length > 0;

  return (
    <li
      className={cn(
        "tarjeta tarjeta-tocable relative isolate flex min-h-[9.5rem] flex-col overflow-hidden",
        tinte,
      )}
    >
      {/*
       * Capa clicable que cubre la ficha entera. Va DEBAJO del contenido en el orden de
       * pintado pero por encima del fondo, así que el texto se sigue pudiendo
       * seleccionar y el botón de nota queda accesible por encima.
       */}
      <button
        type="button"
        onClick={onAgregar}
        aria-label={conVariantes ? `Elegir porción de ${item.name}` : `Agregar ${item.name}`}
        className="absolute inset-0 z-0 rounded-[inherit] outline-none focus-visible:ring-4 focus-visible:ring-[var(--marca-300)]"
      />

      <div className="pointer-events-none relative z-10 flex flex-1 flex-col gap-1 p-4 pb-2">
        <span className="font-heading text-[0.9375rem] leading-tight font-bold">{item.name}</span>
        {item.description ? (
          <span className="text-muted-foreground line-clamp-2 text-xs leading-snug">
            {item.description}
          </span>
        ) : null}
        {conVariantes ? (
          <span className="text-muted-foreground mt-auto pt-1 text-[0.6875rem] font-semibold">
            {item.variants.length} porciones
          </span>
        ) : null}
      </div>

      <div className="relative z-10 flex items-center justify-between gap-2 px-4 pb-4">
        <span className="cifra pointer-events-none text-[0.9375rem]">
          {formatMoney(item.base_price)}
        </span>

        <span className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onNota}
            aria-label={`Agregar ${item.name} con observación`}
            className="bg-card/70 text-muted-foreground hover:bg-card hover:text-foreground flex h-9 items-center gap-1 rounded-full px-2.5 text-[0.6875rem] font-bold transition-colors"
          >
            <Icono nombre="nota" tamano="0.95rem" />
            Nota
          </button>

          <button
            type="button"
            onClick={onAgregar}
            aria-label={conVariantes ? `Elegir porción de ${item.name}` : `Agregar ${item.name}`}
            className="flex size-9 items-center justify-center rounded-full bg-[var(--marca-600)] text-white shadow-[var(--sombra-1)] transition-transform hover:scale-105 active:scale-95"
          >
            <Icono nombre="mas" tamano="1.15rem" />
          </button>
        </span>
      </div>
    </li>
  );
}

/**
 * Elegir porción y escribir la observación, en una sola hoja.
 *
 * Van juntas porque son la misma decisión desde el punto de vista del mesero: "cómo
 * quiere el cliente este plato". Separarlas obligaría a dos hojas seguidas para pedir
 * media bandeja sin cebolla.
 *
 * LOS ATAJOS DE NOTA SON INTERRUPTORES, no botones de un solo sentido. Antes solo
 * añadían: tocar "Sin queso" por error obligaba a borrarlo a mano del texto. Ahora el
 * atajo se ve encendido cuando ya está en la nota y se apaga al volver a tocarlo, que es
 * lo que cualquiera espera de un chip.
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
  const variant: MenuVariantOption | null = item?.variants.find((v) => v.id === variantId) ?? null;
  const unitPrice = variant?.price ?? item?.base_price ?? 0;

  function reset() {
    setVariantId(null);
    setNote("");
  }

  function alternarPreset(preset: string) {
    setNote((actual) => {
      const yaEsta = normalize(actual).includes(normalize(preset));
      if (!yaEsta) return addPreset(actual, preset);

      // Quitarlo: se borra el fragmento y se limpian los separadores que queden sueltos.
      return actual
        .split(/\s*,\s*/)
        .filter((parte) => normalize(parte) !== normalize(preset))
        .join(", ")
        .trim();
    });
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
      <DialogContent className="flex max-h-[88vh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{item?.name}</DialogTitle>
          <DialogDescription>
            {item && item.variants.length > 0
              ? "Elige la porción y, si hace falta, cómo la quiere el cliente."
              : "Escribe cómo quiere el cliente este plato."}
          </DialogDescription>
        </DialogHeader>

        <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-1 py-1">
          {item && item.variants.length > 0 ? (
            <div className="flex flex-col gap-2">
              <span className="rotulo">Porción</span>
              {/* La porción normal NO es una variante: es el precio base del plato. */}
              <OpcionPorcion
                label="Porción normal"
                price={item.base_price}
                selected={variantId === null}
                onSelect={() => setVariantId(null)}
              />
              {item.variants.map((v) => (
                <OpcionPorcion
                  key={v.id}
                  label={v.name}
                  price={v.price}
                  selected={variantId === v.id}
                  onSelect={() => setVariantId(v.id)}
                />
              ))}
            </div>
          ) : null}

          <div className="flex flex-col gap-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="rotulo">Observación</span>
              <span className="text-muted-foreground text-[0.6875rem]">Opcional</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {NOTE_PRESETS.map((preset) => {
                const activo = normalize(note).includes(normalize(preset));
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={activo}
                    onClick={() => alternarPreset(preset)}
                    className={cn(
                      "font-button flex h-9 items-center gap-1 rounded-full border px-3.5 text-xs font-bold transition-colors",
                      activo
                        ? "border-[var(--marca-500)] bg-[var(--marca-100)] text-[var(--marca-700)]"
                        : "border-border text-muted-foreground hover:border-foreground/25 hover:text-foreground",
                    )}
                  >
                    {activo ? <Icono nombre="listo" tamano="0.9rem" /> : null}
                    {preset}
                  </button>
                );
              })}
            </div>

            <Textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={NOTE_MAX}
              rows={2}
              placeholder="O escríbelo tal cual lo dijo el cliente…"
            />

            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground text-[0.6875rem]">
                Sale impreso en la comanda, debajo del plato.
              </span>
              <span
                className={cn(
                  "text-[0.6875rem] tabular-nums",
                  note.length >= NOTE_MAX ? "text-destructive font-bold" : "text-muted-foreground",
                )}
              >
                {note.length}/{NOTE_MAX}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            size="lg"
            className="w-full justify-between"
            onClick={() => {
              if (!item) return;
              const pick: MenuPick = { item, variant, unitPrice, note: cleanNote(note) };
              reset();
              void onConfirm(pick);
            }}
          >
            <span className="flex items-center gap-2">
              <Icono nombre="mas" />
              Agregar
            </span>
            <span className="cifra">{formatMoney(unitPrice)}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OpcionPorcion({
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
        "flex h-14 items-center justify-between gap-3 rounded-[var(--r-sm)] border px-4 text-base transition-colors",
        selected
          ? "border-[var(--marca-500)] bg-[var(--marca-50)] font-bold text-[var(--marca-700)]"
          : "border-border hover:bg-muted",
      )}
    >
      <span className="flex items-center gap-2.5">
        {/* El punto relleno hace de radio: dice cuál está elegida sin depender del
            color de fondo, que en una pantalla al sol se pierde. */}
        <span
          aria-hidden
          className={cn(
            "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
            selected ? "border-[var(--marca-600)]" : "border-input",
          )}
        >
          {selected ? <span className="size-2.5 rounded-full bg-[var(--marca-600)]" /> : null}
        </span>
        {label}
      </span>
      <span className="cifra">{formatMoney(price)}</span>
    </button>
  );
}

function ChipCategoria({
  activa,
  onClick,
  icono,
  children,
}: {
  activa: boolean;
  onClick: () => void;
  icono?: NombreIcono;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={cn(
        "font-button flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[0.8125rem] font-bold whitespace-nowrap transition-all duration-[140ms]",
        // Seleccionado, no principal: filtra la carta, no agrega nada.
        activa
          ? "bg-card text-foreground shadow-[var(--sombra-1)]"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {icono ? <Icono nombre={icono} tamano="1.05rem" /> : null}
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
