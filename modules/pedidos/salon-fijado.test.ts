import { describe, expect, test } from "vitest";

import { ordenarConFijadoPrimero } from "./salon-fijado";

/**
 * El orden de los salones con uno fijado.
 *
 * Es una función pura y el resto del módulo es un hook, así que esto se puede ejercitar
 * sin navegador. Lo que se prueba no es "que ordene": es que NO baraje lo demás y que
 * aguante los casos raros —el salón fijado que el admin dio de baja, sobre todo, porque
 * ahí un fallo dejaría al mesero sin ver ningún salón.
 */
const SALONES = [
  { id: "mango", nombre: "Mango" },
  { id: "frente", nombre: "Frente" },
  { id: "terraza", nombre: "Terraza" },
];

const ids = (lista: { id: string }[]) => lista.map((s) => s.id).join(",");

describe("orden de salones con uno fijado", () => {
  test("el fijado sube al tope", () => {
    const r = ordenarConFijadoPrimero(SALONES, (s) => s.id, "terraza");
    expect(ids(r)).toBe("terraza,mango,frente");
  });

  test("los demás conservan su orden, no se barajan", () => {
    // El mesero también reconoce los salones por su posición: fijar uno no puede
    // reordenar el resto.
    const r = ordenarConFijadoPrimero(SALONES, (s) => s.id, "frente");
    expect(ids(r)).toBe("frente,mango,terraza");
  });

  test("sin fijado, el orden queda intacto", () => {
    expect(ids(ordenarConFijadoPrimero(SALONES, (s) => s.id, null))).toBe(
      "mango,frente,terraza",
    );
  });

  test("un salón fijado que ya no existe no borra la lista", () => {
    // Pasa de verdad: el admin da de baja el salón que el mesero tenía fijado. Si esto
    // devolviera vacío, el mesero se quedaría sin ninguna mesa a la vista.
    const r = ordenarConFijadoPrimero(SALONES, (s) => s.id, "salon-que-ya-no-existe");
    expect(ids(r)).toBe("mango,frente,terraza");
  });

  test("no muta el arreglo original", () => {
    const original = [...SALONES];
    ordenarConFijadoPrimero(SALONES, (s) => s.id, "terraza");
    expect(ids(SALONES)).toBe(ids(original));
  });

  test("una lista vacía no revienta", () => {
    expect(ordenarConFijadoPrimero([], (s: { id: string }) => s.id, "mango")).toEqual([]);
  });
});
