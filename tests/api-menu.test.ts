import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { GET, OPTIONS } from "@/app/api/menu/route";
import { getPublicMenuSnapshot, type PublicMenuResponse } from "@/modules/menu/queries";

// Mock del módulo de queries para aislar la ruta HTTP
vi.mock("@/modules/menu/queries", () => ({
  getPublicMenuSnapshot: vi.fn(),
}));

const mockMenuSnapshot: PublicMenuResponse = {
  version: "menu_v1_20261109_hash987",
  categories: [
    {
      id: "cat-entradas",
      name: "Entradas",
      sort_order: 1,
    },
    {
      id: "cat-bebidas",
      name: "Bebidas",
      sort_order: 2,
    },
  ],
  items: [
    {
      id: "item-empanadas",
      category_id: "cat-entradas",
      name: "Empanadas de Pipián (x3)",
      description: "Tradicionales empanadas de pipián con ají de maní",
      base_price: 12000,
      sort_order: 1,
      variants: [],
    },
    {
      id: "item-cafe",
      category_id: "cat-bebidas",
      name: "Café Especial",
      description: "Café de origen caucano",
      base_price: 5000,
      sort_order: 1,
      variants: [
        { id: "var-cafe-peq", name: "Taza Pequeña (6oz)", price: 5000 },
        { id: "var-cafe-gra", name: "Taza Grande (10oz)", price: 8000 },
      ],
    },
  ],
};

describe("Endpoint /api/menu", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Método OPTIONS (Preflight CORS)", () => {
    it("debe retornar código de estado 204 sin cuerpo", async () => {
      const response = await OPTIONS();
      expect(response.status).toBe(204);
      expect(response.body).toBeNull();
    });

    it("debe incluir las cabeceras CORS obligatorias y de preflight", async () => {
      const response = await OPTIONS();
      const headers = response.headers;

      expect(headers.get("access-control-allow-origin")).toBe("*");
      expect(headers.get("access-control-allow-methods")).toBe("GET, OPTIONS, HEAD");
      expect(headers.get("access-control-allow-headers")).toBe("Content-Type, If-None-Match");
      expect(headers.get("access-control-max-age")).toBe("86400");
    });
  });

  describe("Método GET (Respuestas exitosas y formato)", () => {
    it("debe retornar 200 con el JSON completo estructurado según PublicMenuResponse", async () => {
      vi.mocked(getPublicMenuSnapshot).mockResolvedValueOnce(mockMenuSnapshot);

      const request = new NextRequest("http://localhost:3000/api/menu");
      const response = await GET(request);

      expect(response.status).toBe(200);

      const body = (await response.json()) as PublicMenuResponse;
      expect(body).toEqual(mockMenuSnapshot);

      // Validar contrato estricto del payload JSON
      expect(body).toHaveProperty("version", "menu_v1_20261109_hash987");
      expect(Array.isArray(body.categories)).toBe(true);
      expect(body.categories).toHaveLength(2);
      expect(body.categories[0]).toMatchObject({
        id: "cat-entradas",
        name: "Entradas",
        sort_order: 1,
      });

      expect(Array.isArray(body.items)).toBe(true);
      expect(body.items).toHaveLength(2);
      expect(body.items[0]).toMatchObject({
        id: "item-empanadas",
        category_id: "cat-entradas",
        name: "Empanadas de Pipián (x3)",
        base_price: 12000,
        variants: [],
      });
      expect(body.items[1].variants).toHaveLength(2);
      expect(body.items[1].variants[0]).toMatchObject({
        id: "var-cafe-peq",
        name: "Taza Pequeña (6oz)",
        price: 5000,
      });
    });

    it("debe incluir las cabeceras de cache y CORS esperadas", async () => {
      vi.mocked(getPublicMenuSnapshot).mockResolvedValueOnce(mockMenuSnapshot);

      const request = new NextRequest("http://localhost:3000/api/menu");
      const response = await GET(request);

      const headers = response.headers;
      expect(headers.get("access-control-allow-origin")).toBe("*");
      expect(headers.get("cache-control")).toBe("public, s-maxage=60, stale-while-revalidate=300");
      expect(headers.get("etag")).toBe(`W/"${mockMenuSnapshot.version}"`);
    });

    it("debe manejar un menu vacío sin fallar", async () => {
      const emptyMenu: PublicMenuResponse = {
        version: "menu_empty_v0",
        categories: [],
        items: [],
      };
      vi.mocked(getPublicMenuSnapshot).mockResolvedValueOnce(emptyMenu);

      const request = new NextRequest("http://localhost:3000/api/menu");
      const response = await GET(request);

      expect(response.status).toBe(200);
      const body = (await response.json()) as PublicMenuResponse;
      expect(body.categories).toEqual([]);
      expect(body.items).toEqual([]);
      expect(body.version).toBe("menu_empty_v0");
      expect(response.headers.get("etag")).toBe('W/"menu_empty_v0"');
    });
  });

  describe("Método GET (Caché condicional con ETag e If-None-Match)", () => {
    it("debe retornar 304 (Not Modified) sin cuerpo cuando If-None-Match coincide exactamente", async () => {
      vi.mocked(getPublicMenuSnapshot).mockResolvedValueOnce(mockMenuSnapshot);

      const expectedEtag = `W/"${mockMenuSnapshot.version}"`;
      const request = new NextRequest("http://localhost:3000/api/menu", {
        headers: {
          "if-none-match": expectedEtag,
        },
      });

      const response = await GET(request);

      expect(response.status).toBe(304);
      expect(response.body).toBeNull();
      expect(response.headers.get("etag")).toBe(expectedEtag);
      expect(response.headers.get("cache-control")).toBe("public, s-maxage=60, stale-while-revalidate=300");
      expect(response.headers.get("access-control-allow-origin")).toBe("*");
    });

    it("debe retornar 304 cuando If-None-Match contiene una lista de ETags que incluye el actual", async () => {
      vi.mocked(getPublicMenuSnapshot).mockResolvedValueOnce(mockMenuSnapshot);

      const expectedEtag = `W/"${mockMenuSnapshot.version}"`;
      const request = new NextRequest("http://localhost:3000/api/menu", {
        headers: {
          "if-none-match": `W/"older_hash", ${expectedEtag}, W/"another_hash"`,
        },
      });

      const response = await GET(request);

      expect(response.status).toBe(304);
      expect(response.body).toBeNull();
      expect(response.headers.get("etag")).toBe(expectedEtag);
    });

    it("debe retornar 200 cuando If-None-Match tiene una versión desactualizada", async () => {
      vi.mocked(getPublicMenuSnapshot).mockResolvedValueOnce(mockMenuSnapshot);

      const request = new NextRequest("http://localhost:3000/api/menu", {
        headers: {
          "if-none-match": 'W/"version_vieja"',
        },
      });

      const response = await GET(request);

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.version).toBe(mockMenuSnapshot.version);
      expect(response.headers.get("etag")).toBe(`W/"${mockMenuSnapshot.version}"`);
    });
  });

  describe("Método GET (Manejo de errores 500)", () => {
    it("debe retornar 500 con JSON de error y cabeceras CORS cuando getPublicMenuSnapshot() falla", async () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      vi.mocked(getPublicMenuSnapshot).mockRejectedValueOnce(
        new Error("Error de conexión con la base de datos"),
      );

      const request = new NextRequest("http://localhost:3000/api/menu");
      const response = await GET(request);

      expect(response.status).toBe(500);

      const body = await response.json();
      expect(body).toEqual({ error: "Error al obtener la carta" });

      // Verificar que preserva las cabeceras CORS aún en caso de error
      expect(response.headers.get("access-control-allow-origin")).toBe("*");
      expect(response.headers.get("access-control-allow-methods")).toBe("GET, OPTIONS, HEAD");
      expect(response.headers.get("access-control-allow-headers")).toBe("Content-Type, If-None-Match");

      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });
});
