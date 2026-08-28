import { Page, PageHead } from "@/components/layout/page";
import { ArqueoPanel } from "@/modules/arqueo/components/arqueo-panel";

export const metadata = { title: "Arqueo · Caja" };

/**
 * Columna angosta a propósito: esto es un formulario que se llena de arriba abajo, no un
 * mapa que se barre de lado a lado.
 */
export default function ArqueoPage() {
  return (
    <Page className="max-w-2xl">
      <PageHead
        title="Arqueo de caja"
        icono="arqueo"
        meta="Base al abrir, cuadre al cerrar la jornada"
      />

      <ArqueoPanel />
    </Page>
  );
}
