import { getBrowserClient } from "@/lib/supabase/browser";
import { isNetworkError, reportReachable, reportUnreachable } from "@/modules/offline/connection";
import { db } from "@/modules/offline/db";

import { refreshTablesCache } from "./tables-cache";

export type ReleaseResult =
  | { ok: true }
  | {
      ok: false;
      code: "ORDER_HAS_ITEMS" | "NOT_FOUND" | "FORBIDDEN" | "OFFLINE" | "ERROR";
      message: string;
    };

/**
 * El mesero suelta una mesa que tomó por error.
 *
 * Exige conexión por la misma razón que tomarla: si se soltara offline, la mesa seguiría
 * apareciendo ocupada para los demás meseros hasta que volviera la señal, que es
 * exactamente el problema que se quiere resolver.
 *
 * Solo funciona con la mesa vacía. Si ya hay platos pedidos, el servidor responde
 * ORDER_HAS_ITEMS y la UI lo explica: eso ya no es un toque por error, es comida que
 * alguien tiene que cobrar o anular, y de eso se encarga Caja.
 */
export async function releaseTable(tableId: string, orderId?: string): Promise<ReleaseResult> {
  try {
    const { data, error } = await getBrowserClient().rpc("release_table", {
      p_table_id: tableId,
    });

    if (error) {
      if (isNetworkError(error)) {
        reportUnreachable();
        return { ok: false, code: "OFFLINE", message: "Sin conexión: no puedes soltar la mesa ahora." };
      }
      return { ok: false, code: "ERROR", message: error.message };
    }

    reportReachable();

    const result = data as unknown as { ok: boolean; code: string | null; items?: number } | null;

    if (!result?.ok) {
      const code = (result?.code ?? "ERROR") as "ORDER_HAS_ITEMS" | "NOT_FOUND" | "FORBIDDEN";
      const messages: Record<string, string> = {
        ORDER_HAS_ITEMS:
          "Esta mesa ya tiene platos pedidos. Para liberarla, Caja tiene que cobrarla o anular las líneas.",
        NOT_FOUND: "Esta mesa ya no existe.",
        FORBIDDEN: "Esta mesa no es tuya.",
      };
      await refreshTablesCache();
      return { ok: false, code, message: messages[code] ?? "No se pudo soltar la mesa." };
    }

    // El borrador local se va con la mesa: si quedara, el celular seguiría mostrando un
    // pedido abierto de una mesa que ya no es suya.
    if (orderId) await db.drafts.delete(orderId);

    await refreshTablesCache();
    return { ok: true };
  } catch (error) {
    if (isNetworkError(error)) {
      reportUnreachable();
      return { ok: false, code: "OFFLINE", message: "Sin conexión: no puedes soltar la mesa ahora." };
    }
    return { ok: false, code: "ERROR", message: "No se pudo soltar la mesa." };
  }
}
