import { PrintCuenta } from "@/modules/pagos/components/print-cuenta";

export const metadata = { title: "Cuenta · Caja" };

export default async function PrintCuentaPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ checkId?: string }>;
}) {
  const { orderId } = await params;
  const { checkId } = await searchParams;

  return <PrintCuenta orderId={orderId} checkId={checkId ?? null} />;
}
