"use client";

import { Icono } from "@/components/ui/icon";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatMoney } from "@/lib/money";
import type { OrderCheckRow, OrderItemRow } from "@/modules/pedidos/use-order";
import { unifyItems } from "@/modules/pedidos/unify-items";

import { PaymentForm } from "./payment-form";

/**
 * Cobro directo de una mesa desde la pantalla de detalle en Caja.
 *
 * Elimina el doble paso: abre de inmediato el formulario con los métodos de pago
 * (Efectivo, Transferencia, Mixto) sin navegar a otra página ni requerir un segundo
 * clic en "Cobrar". Al finalizar el pago, ofrece el recibo en la misma pantalla.
 */
export function CobrarDialog({
  tableId,
  tableLabel,
  diningRoomName,
  orderId,
  orderTotal,
  items,
  checks,
  onDone,
  onOrderClosed,
  trigger,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: {
  tableId: string;
  tableLabel: string;
  diningRoomName?: string | null;
  orderId: string;
  orderTotal: number;
  items: OrderItemRow[];
  checks: OrderCheckRow[];
  onDone: () => Promise<void> | void;
  onOrderClosed?: (checkId: string) => void;
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const router = useRouter();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const [selectedCheckId, setSelectedCheckId] = useState<string | null>(null);
  const [justClosedCheckId, setJustClosedCheckId] = useState<string | null>(null);

  const live = items.filter((item) => item.voided_at === null);
  const unifiedItems = unifyItems(live);

  // Primera cuenta pendiente de pago
  const activeCheckId =
    selectedCheckId ?? checks.find((c) => c.paid_at === null)?.id ?? checks[0]?.id ?? null;
  const activeCheck = checks.find((c) => c.id === activeCheckId);

  const anyPaid = checks.some((c) => c.paid_at !== null);
  const pendingChecks = checks.filter((c) => c.paid_at === null);

  function handleOpenChange(next: boolean) {
    if (isControlled) {
      controlledOnOpenChange?.(next);
    } else {
      setUncontrolledOpen(next);
    }
    if (!next) {
      // Al cerrar, si la mesa ya quedó libre, volvemos a mesas
      if (justClosedCheckId) {
        router.push("/caja");
      }
      setSelectedCheckId(null);
      setJustClosedCheckId(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger ? <DialogTrigger render={trigger as React.ReactElement} /> : null}

      <DialogContent className="flex max-h-[92vh] flex-col overflow-hidden sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between gap-2 pr-6">
            <span>Cobrar mesa {tableLabel}</span>
            <span className="text-muted-foreground text-sm font-normal">
              {diningRoomName ?? ""} {orderTotal ? `· ${formatMoney(orderTotal)}` : ""}
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto pt-2">
          {justClosedCheckId ? (
            <div className="flex flex-col gap-4 py-2">
              <div className="rounded-[var(--r-md)] border border-success/40 bg-success-surface p-4">
                <div className="text-success flex items-center gap-2 text-base font-bold">
                  <Icono nombre="listo" tamano="1.35rem" />
                  <span>Mesa {tableLabel} cobrada y liberada</span>
                </div>
                <p className="text-muted-foreground mt-1 text-sm">
                  ¿El cliente quiere el recibo? Se puede imprimir ahora o después: queda
                  disponible mientras exista la venta.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button
                  className="h-12 flex-1"
                  render={<Link href={`/imprimir/recibo/${justClosedCheckId}`} />}
                >
                  <Icono nombre="imprimir" />
                  Imprimir recibo
                </Button>
                <Button
                  variant="outline"
                  className="h-12 flex-1"
                  onClick={() => {
                    handleOpenChange(false);
                    router.push("/caja");
                  }}
                >
                  Volver a las mesas
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Si hay múltiples subcuentas, selector de cuentas */}
              {checks.length > 1 ? (
                <div className="flex flex-col gap-2">
                  <span className="rotulo">Selecciona la cuenta a cobrar</span>
                  <div className="flex flex-wrap gap-1.5">
                    {checks.map((check) => {
                      const isPaid = check.paid_at !== null;
                      const isSelected = check.id === activeCheckId;
                      return (
                        <button
                          key={check.id}
                          type="button"
                          disabled={isPaid}
                          onClick={() => setSelectedCheckId(check.id)}
                          className={`font-button flex items-center gap-2 rounded-[var(--r-sm)] border px-3 py-2 text-sm transition-colors ${
                            isPaid
                              ? "opacity-50 line-through"
                              : isSelected
                                ? "border-[var(--marca-500)] bg-[var(--marca-50)] text-[var(--marca-700)] font-bold"
                                : "border-border hover:bg-muted"
                          }`}
                        >
                          <span>Cuenta {check.seq}</span>
                          <span className="tabular-nums">
                            {formatMoney(check.total)}
                          </span>
                          {isPaid ? <span className="text-xs">✓ Pagada</span> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Resumen compacto de consumos unificados */}
              <div className="hundido rounded-[var(--r-md)] p-3">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-xs">
                  <span className="rotulo">Consumo de la mesa</span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 gap-1 px-2 text-xs"
                      render={
                        <Link
                          href={
                            activeCheckId && checks.length > 1
                              ? `/imprimir/cuenta/${orderId}?checkId=${activeCheckId}`
                              : `/imprimir/cuenta/${orderId}`
                          }
                        />
                      }
                    >
                      <Icono nombre="imprimir" tamano="0.85rem" />
                      {checks.length > 1 && activeCheck
                        ? `Imprimir Cuenta ${activeCheck.seq}`
                        : "Imprimir cuenta"}
                    </Button>
                    {!anyPaid && live.length > 1 ? (
                      <Link
                        href={`/caja/mesa/${tableId}/cerrar`}
                        className="text-primary hover:underline font-semibold"
                      >
                        Dividir cuenta
                      </Link>
                    ) : null}
                  </div>
                </div>
                <ul className="flex max-h-32 flex-col gap-1 overflow-y-auto text-sm">
                  {unifiedItems.map((item, idx) => (
                    <li key={idx} className="flex justify-between gap-2 py-0.5 text-xs">
                      <span className="min-w-0 truncate">
                        <span className="font-semibold">{item.qty}×</span> {item.item_name}
                        {item.variant_name ? (
                          <span className="text-muted-foreground"> · {item.variant_name}</span>
                        ) : null}
                        {item.note ? (
                          <span className="text-[var(--marca-700)] block italic">
                            “{item.note}”
                          </span>
                        ) : null}
                      </span>
                      <span className="text-muted-foreground shrink-0 tabular-nums">
                        {item.line_total !== undefined ? formatMoney(item.line_total) : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Formulario de pago directo */}
              {activeCheck && activeCheck.paid_at === null ? (
                <PaymentForm
                  checkId={activeCheck.id}
                  total={Number(activeCheck.total)}
                  onPaid={async ({ orderClosed }) => {
                    if (orderClosed) {
                      setJustClosedCheckId(activeCheck.id);
                      onOrderClosed?.(activeCheck.id);
                    } else {
                      // Quedan otras subcuentas pendientes
                      const nextPending = pendingChecks.find((c) => c.id !== activeCheck.id);
                      if (nextPending) setSelectedCheckId(nextPending.id);
                      await onDone();
                    }
                  }}
                />
              ) : (
                <div className="flex flex-col gap-3 py-4 text-center">
                  <p className="text-muted-foreground text-sm">
                    Todas las cuentas están pagadas.
                  </p>
                  <Button onClick={() => router.push("/caja")}>Volver a las mesas</Button>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
