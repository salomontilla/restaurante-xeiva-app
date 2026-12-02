import { describe, expect, test } from "vitest";

import {
  compactMoney,
  formatearMinutos,
  getTodayBogota,
  isSingleDayRange,
  isTodayRange,
  mediana,
} from "./format";

/**
 * La mediana es la pieza que sostiene todo el informe de tiempo de mesa: si estuviera
 * mal, el número que el dueño mira para decidir estaría mal y nada lo delataría.
 */
describe("mediana", () => {
  test("impares: el del medio", () => {
    expect(mediana([5, 1, 3])).toBe(3);
  });

  test("pares: el promedio de los dos del medio, redondeado", () => {
    expect(mediana([1, 2, 3, 4])).toBe(3); // (2+3)/2 = 2.5 → 3
  });

  test("un solo valor es su propia mediana", () => {
    expect(mediana([42])).toBe(42);
  });

  test("sin datos no se inventa un cero", () => {
    // Un 0 se leería como "las mesas duran nada"; null se pinta como "—".
    expect(mediana([])).toBeNull();
  });

  test("aguanta el valor extremo que arruinaría un promedio", () => {
    // Es LA razón de usar mediana: la mesa que nadie cerró. El promedio daría 2884.
    expect(mediana([2, 3, 5, 6, 14400])).toBe(5);
  });

  test("no reordena el arreglo de quien llama", () => {
    const original = [5, 1, 3];
    mediana(original);
    expect(original).toEqual([5, 1, 3]);
  });
});

describe("minutos a texto", () => {
  test("menos de un minuto no se dice '0 min'", () => {
    expect(formatearMinutos(0)).toBe("menos de 1 min");
    expect(formatearMinutos(0.4)).toBe("menos de 1 min");
  });

  test("menos de una hora, en minutos", () => {
    expect(formatearMinutos(1)).toBe("1 min");
    expect(formatearMinutos(59)).toBe("59 min");
  });

  test("desde una hora, con dos dígitos para que la columna alinee", () => {
    expect(formatearMinutos(60)).toBe("1 h 00");
    expect(formatearMinutos(65)).toBe("1 h 05");
    expect(formatearMinutos(138)).toBe("2 h 18");
  });

  test("sin dato se pinta una raya, no un cero", () => {
    expect(formatearMinutos(null)).toBe("—");
  });
});

describe("dinero compacto para ejes y etiquetas", () => {
  test("millones con un decimal", () => {
    expect(compactMoney(1_250_000)).toBe("$1,3 M");
  });

  test("miles redondeados", () => {
    expect(compactMoney(450_000)).toBe("$450k");
  });

  test("cifras pequeñas tal cual", () => {
    expect(compactMoney(800)).toBe("$800");
  });
});

describe("temporalidad hoy en Colombia (America/Bogota)", () => {
  test("respeta la fecha local de Colombia después de las 7 PM (cuando UTC ya cambió de día)", () => {
    // 2026-11-30T02:30:00Z = 2026-11-29 21:30 en Colombia (UTC-5)
    const lateNightBogota = new Date("2026-11-30T02:30:00.000Z");
    expect(getTodayBogota(lateNightBogota)).toBe("2026-11-29");
  });

  test("isTodayRange solo es true cuando from === to y coincide con hoy en Bogotá", () => {
    const now = new Date("2026-11-29T18:00:00.000Z"); // 13:00 en Colombia
    expect(isTodayRange("2026-11-29", "2026-11-29", now)).toBe(true);
    expect(isTodayRange("2026-11-28", "2026-11-29", now)).toBe(false);
    expect(isTodayRange("2026-11-28", "2026-11-28", now)).toBe(false);
    expect(isTodayRange("2026-11-29", "2026-11-30", now)).toBe(false);
  });

  test("isSingleDayRange es true solo cuando ambas fechas son iguales y no vacías", () => {
    expect(isSingleDayRange("2026-11-29", "2026-11-29")).toBe(true);
    expect(isSingleDayRange("2026-08-14", "2026-08-14")).toBe(true);
    expect(isSingleDayRange("2026-11-28", "2026-11-29")).toBe(false);
    expect(isSingleDayRange("", "")).toBe(false);
    expect(isSingleDayRange("", "2026-11-29")).toBe(false);
  });
});
