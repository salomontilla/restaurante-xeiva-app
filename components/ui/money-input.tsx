"use client";

import * as React from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/**
 * Campo de dinero con separador de miles.
 *
 * El problema real: en pesos colombianos las cifras son largas —un arqueo se cierra con
 * 1250000 en el cajón— y en un `<input type="number">` eso se ve como `1250000`. Nadie
 * puede confirmar de un vistazo si tecleó un cero de más, y un cero de más en un arqueo
 * es un descuadre inventado.
 *
 * Cómo funciona: lo que se ve es un `type="text"` con puntos de miles, formateado en
 * cada tecla. Lo que se ENVÍA es un `<input type="hidden">` con el número pelado, para
 * que los Server Actions que ya leen `formData.get("price")` no cambien nada.
 *
 * Por qué no `type="number"` con formato encima: el navegador no deja poner puntos en un
 * campo numérico —los descarta o invalida el valor— y en Android el teclado numérico ya
 * lo da `inputMode="numeric"` sin arrastrar las flechitas de incremento, que en un
 * celular solo estorban.
 *
 * Solo enteros: en este proyecto no hay centavos (ver lib/money.ts).
 */

const GROUPER = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });

/** `"1.250.000"` → `1250000`. Cualquier cosa que no sea dígito se descarta. */
export function parseMoneyInput(display: string): number | null {
  const digits = display.replace(/\D/g, "");
  if (digits === "") return null;
  const n = Number(digits);
  return Number.isSafeInteger(n) ? n : null;
}

/** `1250000` → `"1.250.000"`. */
function formatForDisplay(value: number | null): string {
  return value === null ? "" : GROUPER.format(value);
}

export function MoneyInput({
  name,
  value,
  defaultValue,
  onValueChange,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type"> & {
  /** Si se pasa, se emite un input oculto con el número pelado para el submit del form. */
  name?: string;
  /** Modo controlado. `null` = vacío. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
}) {
  const controlled = value !== undefined;
  const [inner, setInner] = React.useState<number | null>(defaultValue ?? null);
  const current = controlled ? value : inner;

  // El texto se guarda aparte del número para no pelear con quien está escribiendo: si
  // se reformateara desde el número en cada tecla, borrar un dígito en la mitad saltaría
  // el cursor al final.
  const [display, setDisplay] = React.useState(() => formatForDisplay(current ?? null));

  // Resincroniza cuando el valor cambia desde afuera (ej. el form se reinicia), pero no
  // mientras el campo tiene el foco.
  const focused = React.useRef(false);
  React.useEffect(() => {
    if (!focused.current && parseMoneyInput(display) !== (current ?? null)) {
      setDisplay(formatForDisplay(current ?? null));
    }
    // `display` a propósito fuera: este efecto reacciona al valor externo, no al tecleo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const parsed = parseMoneyInput(event.target.value);
    setDisplay(formatForDisplay(parsed));
    if (!controlled) setInner(parsed);
    onValueChange?.(parsed);
  }

  return (
    <>
      <Input
        {...props}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={display}
        onChange={handleChange}
        onFocus={(event) => {
          focused.current = true;
          props.onFocus?.(event);
        }}
        onBlur={(event) => {
          focused.current = false;
          props.onBlur?.(event);
        }}
        className={cn("cifra text-right", className)}
      />
      {name ? <input type="hidden" name={name} value={current ?? ""} /> : null}
    </>
  );
}
