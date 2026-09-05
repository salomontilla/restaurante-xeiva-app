"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Icono } from "@/components/ui/icon";

import { getBill, type BillData } from "../actions";
import { BillTicket } from "./bill-ticket";

/**
 * Pantalla de impresión de la cuenta / pre-cuenta con precios.
 *
 * Se imprime en papel térmico de 80mm para entregar al cliente o usar en Caja.
 * No marca nada ni cambia estados en la base de datos: se puede imprimir cuantas
 * veces sea necesario.
 */
export function PrintCuenta({
  orderId,
  checkId,
}: {
  orderId: string;
  checkId?: string | null;
}) {
  const router = useRouter();
  const [bill, setBill] = useState<BillData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const result = await getBill(orderId, checkId);
      if (cancelled) return;

      if (!result.ok) {
        setError(result.message);
        return;
      }

      setBill(result.bill);
      setTimeout(() => window.print(), 300);
    })();

    return () => {
      cancelled = true;
    };
  }, [orderId, checkId]);

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3 p-6">
        <p role="alert" className="text-destructive">
          {error}
        </p>
        <Button variant="outline" onClick={() => router.back()}>
          Volver
        </Button>
      </div>
    );
  }

  if (!bill) {
    return <p className="text-muted-foreground p-6 text-sm">Preparando la cuenta…</p>;
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="font-semibold">
            Cuenta · Mesa {bill.order.table_label}
            {bill.check.seq ? ` (Cuenta ${bill.check.seq})` : ""}
          </h1>
          <p className="text-muted-foreground text-sm">
            Detalle con precios para el cliente antes de cobrar.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.print()}>
            <Icono nombre="imprimir" />
            Imprimir otra vez
          </Button>
          <Button onClick={() => router.back()}>Volver a la mesa</Button>
        </div>
      </div>

      <div className="border print:border-0">
        <BillTicket bill={bill} />
      </div>
    </div>
  );
}
