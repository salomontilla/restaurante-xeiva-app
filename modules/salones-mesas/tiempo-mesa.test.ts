import { describe, expect, test } from "vitest";

import { desfaseDeReloj, formatearDuracion } from "./tiempo-mesa";

/**
 * El formato de la duración de una mesa.
 *
 * Lo que se prueba no es "que reste bien": es que los casos raros no produzcan basura en
 * pantalla. Un reloj desajustado, una mesa que nadie cerró, un dato ausente — cada uno
 * tiene una respuesta pensada, y si alguna se rompe el mapa de Caja muestra un número
 * absurdo justo en la pantalla que se mira toda la jornada.
 */
const AHORA = Date.parse("2026-08-30T12:00:00Z");
const haceMinutos = (n: number) => new Date(AHORA - n * 60_000).toISOString();

describe("duración de una mesa", () => {
  test("menos de un minuto se dice 'recién', no '0 min'", () => {
    expect(formatearDuracion(haceMinutos(0), 0, AHORA)).toBe("recién");
    expect(formatearDuracion(haceMinutos(0.5), 0, AHORA)).toBe("recién");
  });

  test("menos de una hora, en minutos", () => {
    expect(formatearDuracion(haceMinutos(1), 0, AHORA)).toBe("1 min");
    expect(formatearDuracion(haceMinutos(25), 0, AHORA)).toBe("25 min");
    expect(formatearDuracion(haceMinutos(59), 0, AHORA)).toBe("59 min");
  });

  test("desde una hora, en horas y minutos con dos dígitos", () => {
    // Dos dígitos para que la columna de tiempos quede alineada entre fichas.
    expect(formatearDuracion(haceMinutos(60), 0, AHORA)).toBe("1 h 00");
    expect(formatearDuracion(haceMinutos(65), 0, AHORA)).toBe("1 h 05");
    expect(formatearDuracion(haceMinutos(138), 0, AHORA)).toBe("2 h 18");
  });

  test("más de un día se dice en días: es una anomalía, no una mesa larga", () => {
    // La mesa que nadie cerró. "31 h 20" se leería como un dato; "1 día" se lee como un
    // problema, que es lo que es.
    expect(formatearDuracion(haceMinutos(60 * 25), 0, AHORA)).toBe("1 día");
    expect(formatearDuracion(haceMinutos(60 * 50), 0, AHORA)).toBe("2 días");
  });

  test("un reloj adelantado no produce duraciones negativas", () => {
    // Sin protección esto daría "-30 min", que parece un programa roto.
    const enElFuturo = new Date(AHORA + 30 * 60_000).toISOString();
    expect(formatearDuracion(enElFuturo, 0, AHORA)).toBe("recién");
  });

  test("el desfase de reloj corrige la resta", () => {
    // El navegador va 20 minutos atrasado: sin corregir mostraría 5 min en vez de 25.
    const desfase = 20 * 60_000;
    expect(formatearDuracion(haceMinutos(5), desfase, AHORA)).toBe("25 min");
  });

  test("sin dato no se inventa nada", () => {
    expect(formatearDuracion(null, 0, AHORA)).toBeNull();
    expect(formatearDuracion(undefined, 0, AHORA)).toBeNull();
    expect(formatearDuracion("no es una fecha", 0, AHORA)).toBeNull();
  });
});

describe("desfase entre el reloj del servidor y el del navegador", () => {
  test("sin hora de servidor se asume que no hay desfase", () => {
    // Mejor medir con el reloj local que no medir: el error típico es de segundos.
    expect(desfaseDeReloj(null)).toBe(0);
    expect(desfaseDeReloj(undefined)).toBe(0);
    expect(desfaseDeReloj("no es una fecha")).toBe(0);
  });

  test("un servidor adelantado da desfase positivo", () => {
    const enElFuturo = new Date(Date.now() + 60_000).toISOString();
    expect(desfaseDeReloj(enElFuturo)).toBeGreaterThan(50_000);
  });
});
