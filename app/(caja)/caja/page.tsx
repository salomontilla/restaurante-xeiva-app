import { Page } from "@/components/layout/page";
import { TableMap } from "@/modules/salones-mesas/components/table-map";

export const metadata = { title: "Mesas · Caja" };

/**
 * Pantalla principal de Caja.
 *
 * El mapa vive en cliente porque Realtime exige un WebSocket desde el navegador: no hay
 * forma de mantenerlo abierto desde un Server Component. El encabezado lo pinta el
 * propio mapa, porque las cifras del titulo salen de los datos en vivo.
 */
export default function CajaPage() {
  return (
    <Page>
      <TableMap />
    </Page>
  );
}
