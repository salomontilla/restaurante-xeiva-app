import { describe, expect, test } from "vitest";
import { unifyItems } from "./unify-items";

describe("unifyItems", () => {
  test("unifica platos idénticos sin observaciones sumando sus cantidades", () => {
    const input = [
      { id: "1", qty: 1, item_name: "Churrasco", variant_name: null, note: null, line_total: 35000 },
      { id: "2", qty: 1, item_name: "Churrasco", variant_name: null, note: null, line_total: 35000 },
    ];

    const result = unifyItems(input);
    expect(result).toHaveLength(1);
    expect(result[0].qty).toBe(2);
    expect(result[0].line_total).toBe(70000);
    expect(result[0].item_name).toBe("Churrasco");
  });

  test("mantiene separados los platos que tienen observaciones", () => {
    const input = [
      { id: "1", qty: 1, item_name: "Churrasco", variant_name: null, note: null, line_total: 35000 },
      { id: "2", qty: 1, item_name: "Churrasco", variant_name: null, note: "término medio", line_total: 35000 },
      { id: "3", qty: 1, item_name: "Churrasco", variant_name: null, note: "bien asado", line_total: 35000 },
    ];

    const result = unifyItems(input);
    expect(result).toHaveLength(3);
    expect(result[0].qty).toBe(1);
    expect(result[0].note).toBeNull();
    expect(result[1].qty).toBe(1);
    expect(result[1].note).toBe("término medio");
    expect(result[2].qty).toBe(1);
    expect(result[2].note).toBe("bien asado");
  });

  test("unifica múltiples sin nota pero conserva los de con nota individuales", () => {
    const input = [
      { id: "1", qty: 1, item_name: "Churrasco", variant_name: null, note: null, line_total: 35000 },
      { id: "2", qty: 1, item_name: "Churrasco", variant_name: null, note: "sin ensalada", line_total: 35000 },
      { id: "3", qty: 1, item_name: "Churrasco", variant_name: null, note: null, line_total: 35000 },
      { id: "4", qty: 1, item_name: "Churrasco", variant_name: null, note: "sin ensalada", line_total: 35000 },
    ];

    const result = unifyItems(input);
    // Dos sin nota se unen en uno de qty 2; los dos con nota permanecen individuales
    expect(result).toHaveLength(3);
    expect(result[0].qty).toBe(2);
    expect(result[0].note).toBeNull();
    expect(result[1].qty).toBe(1);
    expect(result[1].note).toBe("sin ensalada");
    expect(result[2].qty).toBe(1);
    expect(result[2].note).toBe("sin ensalada");
  });

  test("no mezcla variantes distintas aunque no tengan nota", () => {
    const input = [
      { id: "1", qty: 1, item_name: "Churrasco", variant_name: "Entero", note: null },
      { id: "2", qty: 1, item_name: "Churrasco", variant_name: "Media porción", note: null },
      { id: "3", qty: 1, item_name: "Churrasco", variant_name: "Entero", note: null },
    ];

    const result = unifyItems(input);
    expect(result).toHaveLength(2);
    const entero = result.find((r) => r.variant_name === "Entero");
    const media = result.find((r) => r.variant_name === "Media porción");
    expect(entero?.qty).toBe(2);
    expect(media?.qty).toBe(1);
  });
});
