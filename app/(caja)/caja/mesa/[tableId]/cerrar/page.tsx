import { Page } from "@/components/layout/page";
import { Checkout } from "@/modules/pagos/components/checkout";

export const metadata = { title: "Cobrar · Caja" };

export default async function CerrarMesaPage({
  params,
}: PageProps<"/caja/mesa/[tableId]/cerrar">) {
  const { tableId } = await params;

  return (
    <Page className="max-w-3xl">
      <Checkout tableId={tableId} />
    </Page>
  );
}
