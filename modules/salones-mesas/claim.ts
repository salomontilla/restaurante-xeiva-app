import { getBrowserClient } from "@/lib/supabase/browser";
import { isNetworkError, reportReachable, reportUnreachable } from "@/modules/offline/connection";

import { refreshTablesCache } from "./tables-cache";

export type ClaimCode =
  | "TABLE_TAKEN"
  | "NOT_FOUND"
  | "FORBIDDEN"
  /** No hay turno: Caja todavía no ha abierto el arqueo del día. */
  | "CAJA_CERRADA"
  | "OFFLINE"
  | "ERROR";

export type ClaimResult = { ok: true } | { ok: false; code: ClaimCode; message: string };

/**
 * El mesero toma una mesa libre.
 *
 * Es la ÚNICA acción del mesero que EXIGE conexión, y hay que ser explícito sobre por
 * qué: dos meseros sin señal no pueden resolver entre ellos quién se quedó con la mesa 5.
 * Si se permitiera offline, ambos creerían tenerla y uno perdería su pedido al
 * sincronizar.
 *
 * Todo lo demás —agregar platos a una mesa que ya es suya, enviar, consultar la carta—
 * sí funciona sin señal.
 *
 * El servidor además exige que haya una caja abierta (`CAJA_CERRADA`): sin turno no se
 * empieza a atender. Ese candado NO alcanza a enviar platos — una mesa que ya arrancó
 * termina en paz aunque Caja cierre el arqueo con gente todavía comiendo.
 */
export async function claimTable(tableId: string): Promise<ClaimResult> {
  try {
    const { data, error } = await getBrowserClient().rpc("claim_table", { p_table_id: tableId });

    if (error) {
      if (isNetworkError(error)) {
        reportUnreachable();
        return { ok: false, code: "OFFLINE", message: "Sin conexión: no puedes tomar mesas nuevas." };
      }
      return { ok: false, code: "ERROR", message: error.message };
    }

    reportReachable();

    const result = data as { ok: boolean; code: string | null } | null;

    if (!result?.ok) {
      const code = (result?.code ?? "ERROR") as ClaimCode;
      const messages: Record<string, string> = {
        TABLE_TAKEN: "Otro mesero tomó esta mesa primero.",
        NOT_FOUND: "Esta mesa ya no existe.",
        FORBIDDEN: "No tienes permiso para tomar mesas.",
        // El mensaje nombra la salida, no solo el problema: quién lo desbloquea y dónde.
        CAJA_CERRADA:
          "Todavía no hay turno abierto. Caja tiene que abrir la caja desde Arqueo para que puedas empezar.",
      };
      // Refrescar deja el celular viendo quién la tiene ahora, no un estado viejo.
      await refreshTablesCache();
      return { ok: false, code, message: messages[code] ?? "No se pudo tomar la mesa." };
    }

    await refreshTablesCache();
    return { ok: true };
  } catch (error) {
    if (isNetworkError(error)) {
      reportUnreachable();
      return { ok: false, code: "OFFLINE", message: "Sin conexión: no puedes tomar mesas nuevas." };
    }
    return { ok: false, code: "ERROR", message: "No se pudo tomar la mesa." };
  }
}
