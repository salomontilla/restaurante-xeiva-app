import { Page } from "@/components/layout/page";
import { OrderDetail } from "@/modules/pedidos/components/order-detail";

export const metadata = { title: "Mesa · Caja" };

export default async function CajaMesaPage({ params }: PageProps<"/caja/mesa/[tableId]">) {
  const { tableId } = await params;

  return (
    <Page className="max-w-3xl">
      <OrderDetail tableId={tableId} />
    </Page>
  );
}
