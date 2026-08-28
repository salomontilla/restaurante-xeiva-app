"use client";

import { Icono } from "@/components/ui/icon";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Pildora } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MoneyInput } from "@/components/ui/money-input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";

import {
  addCashMovement,
  closeCashSession,
  getCashSession,
  openCashSession,
  type CashSessionDetail,
} from "../actions";

/**
 * Arqueo de caja.
 *
 * Mientras la caja está abierta, el esperado se calcula EN VIVO —el cajero necesita
 * verlo actualizado—. Al cerrar se congela: si mañana se anula una línea, el descuadre
 * de este arqueo no cambia. Se deriva lo actual, se congela lo histórico.
 */
export function ArqueoPanel() {
  const [detail, setDetail] = useState<CashSessionDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const result = await getCashSession();
    setLoading(false);

    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    setDetail(result.detail);
  }, []);

  useEffect(() => {
    const initial = setTimeout(() => void refresh(), 0);
    return () => clearTimeout(initial);
  }, [refresh]);

  if (loading) {
    return <p className="text-muted-foreground text-sm">Cargando…</p>;
  }

  const session = detail?.session ?? null;

  if (!session || session.closed_at) {
    return <AbrirCaja onDone={refresh} ultimoCierre={session} />;
  }

  return <CajaAbierta detail={detail!} onDone={refresh} />;
}

function AbrirCaja({
  onDone,
  ultimoCierre,
}: {
  onDone: () => Promise<void>;
  ultimoCierre: CashSessionDetail["session"];
}) {
  const [base, setBase] = useState<number | null>(null);
  const [pending, setPending] = useState(false);

  async function abrir() {
    setPending(true);
    const result = await openCashSession(base ?? 0);
    setPending(false);

    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success("Caja abierta.");
    await onDone();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Abrir caja</CardTitle>
        <CardDescription>
          Anota con cuánta plata empiezas el día. Se cuenta como parte del cajón al cerrar.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {ultimoCierre?.closed_at ? (
          <p className="text-muted-foreground text-sm">
            El último arqueo se cerró el{" "}
            {new Date(ultimoCierre.closed_at).toLocaleDateString("es-CO")} con{" "}
            {formatMoney(ultimoCierre.counted_cash)} contados.
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <Label htmlFor="base">Base (fondo para vueltos)</Label>
          <MoneyInput
            id="base"
            value={base}
            onValueChange={setBase}
            placeholder="100.000"
            className="h-12 text-lg"
          />
        </div>

        <Button className="h-12 self-start" onClick={() => void abrir()} disabled={pending}>
          {pending ? "Abriendo…" : "Abrir caja"}
        </Button>
      </CardContent>
    </Card>
  );
}

function CajaAbierta({
  detail,
  onDone,
}: {
  detail: CashSessionDetail;
  onDone: () => Promise<void>;
}) {
  const session = detail.session!;
  const esperado = Number(detail.live_expected_cash);

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              Caja abierta
              <Pildora tono="exito" icono="reloj">
                desde las{" "}
                {new Date(session.opened_at).toLocaleTimeString("es-CO", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Pildora>
            </CardTitle>
            <CardDescription>
              Abrió {detail.opened_by_name} con {formatMoney(session.opening_float)} de base.
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={() => void onDone()} aria-label="Actualizar">
            <Icono nombre="actualizar" titulo="Actualizar" />
          </Button>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="tinte-marca flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-[var(--r-md)] px-5 py-4">
            <span className="rotulo">Debería haber en el cajón</span>
            <span className="cifra-titular text-[2rem] text-[var(--marca-700)]">
              {formatMoney(esperado)}
            </span>
          </div>

          <dl className="flex flex-col gap-0">
            <Fila label="Base con la que abrió" value={formatMoney(session.opening_float)} />
            <Fila
              label={`Ventas en efectivo · ${detail.payments_count} ${detail.payments_count === 1 ? "pago" : "pagos"}`}
              value={formatMoney(detail.sales_cash)}
            />
            {detail.movements_in > 0 ? (
              <Fila label="Ingresos al cajón" value={`+ ${formatMoney(detail.movements_in)}`} />
            ) : null}
            {detail.movements_out > 0 ? (
              <Fila
                label="Retiros del cajón"
                value={`− ${formatMoney(detail.movements_out)}`}
                tono="resta"
              />
            ) : null}
          </dl>

          {detail.sales_transfers > 0 ? (
            <p className="text-muted-foreground flex items-start gap-2 text-xs leading-relaxed">
              <Icono nombre="cobrar" className="mt-px shrink-0" tamano="1rem" />
              Además hay {formatMoney(detail.sales_transfers)} cobrados por transferencia. No
              van al cajón, así que no cuentan para este arqueo.
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Movimientos detail={detail} onDone={onDone} />
      <CerrarCaja detail={detail} esperado={esperado} onDone={onDone} />
    </div>
  );
}

function Fila({
  label,
  value,
  tono,
}: {
  label: string;
  value: string;
  /** `resta` pinta la cifra en rojo: es plata que SALE del cajón. */
  tono?: "resta";
}) {
  return (
    <div className="border-border/70 flex items-baseline justify-between gap-3 border-b py-2.5 text-sm last:border-b-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("cifra", tono === "resta" && "text-destructive")}>{value}</dd>
    </div>
  );
}

/**
 * Retiros e ingresos durante la jornada.
 *
 * Es lo que más descuadra arqueos en la vida real: pagarle al de las gaseosas con plata
 * del cajón y no anotarlo hace que al final falte dinero sin explicación.
 */
function Movimientos({
  detail,
  onDone,
}: {
  detail: CashSessionDetail;
  onDone: () => Promise<void>;
}) {
  const [kind, setKind] = useState<"retiro" | "ingreso">("retiro");
  const [amount, setAmount] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);

  async function registrar() {
    setPending(true);
    const result = await addCashMovement(kind, amount ?? 0, reason);
    setPending(false);

    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    setAmount(null);
    setReason("");
    toast.success(kind === "retiro" ? "Retiro registrado." : "Ingreso registrado.");
    await onDone();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Movimientos del cajón</CardTitle>
        <CardDescription>
          Plata que entra o sale sin ser una venta: pagarle a un proveedor, mandar por hielo.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {detail.movements.length > 0 ? (
          <ul className="flex flex-col gap-1 text-sm">
            {detail.movements.map((movement) => (
              <li key={movement.id} className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2">
                  {movement.kind === "retiro" ? (
                    <Icono nombre="arriba" className="text-destructive shrink-0" />
                  ) : (
                    <Icono nombre="abajo" className="text-success shrink-0" />
                  )}
                  <span className="truncate">{movement.reason}</span>
                </span>
                <span className="shrink-0 tabular-nums">
                  {movement.kind === "retiro" ? "−" : "+"} {formatMoney(movement.amount)}
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="flex flex-wrap items-end gap-2">
          <div className="flex gap-1">
            {(["retiro", "ingreso"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setKind(option)}
                className={cn(
                  "h-10 rounded-md border px-3 text-sm capitalize",
                  kind === option ? "border-primary bg-primary/10" : "hover:bg-accent",
                )}
              >
                {option}
              </button>
            ))}
          </div>

          <MoneyInput
            value={amount}
            onValueChange={setAmount}
            placeholder="Monto"
            className="h-10 w-32"
          />
          <Input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Motivo"
            className="h-10 flex-1"
          />
          <Button
            variant="outline"
            className="h-10"
            disabled={pending || !amount || !reason.trim()}
            onClick={() => void registrar()}
          >
            Registrar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function CerrarCaja({
  detail,
  esperado,
  onDone,
}: {
  detail: CashSessionDetail;
  esperado: number;
  onDone: () => Promise<void>;
}) {
  const session = detail.session!;
  const [counted, setCounted] = useState<number | null>(null);
  const [countedTransfers, setCountedTransfers] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [pending, setPending] = useState(false);
  const [confirmOpenOrders, setConfirmOpenOrders] = useState(false);

  const countedNumber = counted ?? 0;
  const diferencia = counted === null ? null : countedNumber - esperado;

  async function cerrar() {
    setPending(true);
    const result = await closeCashSession({
      sessionId: session.id,
      countedCash: countedNumber,
      countedTransfers,
      notes: notes.trim() || null,
      allowOpenOrders: confirmOpenOrders,
    });
    setPending(false);

    if (!result.ok) {
      if (result.code === "OPEN_ORDERS") {
        setConfirmOpenOrders(true);
        toast.warning(
          `Quedan ${result.openOrders} mesa(s) sin cobrar. Toca cerrar otra vez para hacerlo de todas formas.`,
        );
        return;
      }
      toast.error(result.message);
      return;
    }

    toast.success(
      result.difference === 0
        ? "Caja cerrada y cuadrada."
        : `Caja cerrada con una diferencia de ${formatMoney(Math.abs(result.difference))}.`,
    );
    await onDone();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cerrar caja</CardTitle>
        <CardDescription>
          Cuenta todo lo que hay en el cajón, incluida la base.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="counted">Efectivo contado</Label>
          <MoneyInput
            id="counted"
            value={counted}
            onValueChange={setCounted}
            className="h-14 text-2xl"
          />
        </div>

        {diferencia !== null && diferencia !== 0 ? (
          <div
            className={cn(
              "rounded-md p-3 text-sm",
              diferencia < 0
                ? "bg-destructive/10 text-destructive"
                : "bg-warning/15 text-warning-foreground",
            )}
          >
            {diferencia < 0 ? "Faltan " : "Sobran "}
            <strong className="tabular-nums">{formatMoney(Math.abs(diferencia))}</strong>. Explica
            por qué antes de cerrar.
          </div>
        ) : null}

        {diferencia === 0 ? (
          <p className="text-success text-sm font-medium">La caja cuadra exactamente.</p>
        ) : null}

        {detail.sales_transfers > 0 ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor="transfers">
              Transferencias verificadas en el banco (opcional)
            </Label>
            <MoneyInput
              id="transfers"
              value={countedTransfers}
              onValueChange={setCountedTransfers}
              placeholder={String(detail.sales_transfers)}
              className="h-12"
            />
            {detail.transfers.length > 0 ? (
              <ul className="text-muted-foreground flex flex-col gap-0.5 text-xs">
                {detail.transfers.map((transfer, index) => (
                  <li key={index} className="flex justify-between gap-2">
                    <span>{transfer.reference ?? "sin referencia"}</span>
                    <span className="tabular-nums">{formatMoney(transfer.amount)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-col gap-2">
          <Label htmlFor="notes">
            Observaciones{diferencia !== null && diferencia !== 0 ? " (obligatorio)" : " (opcional)"}
          </Label>
          <Textarea
            id="notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Se le pagó al de las gaseosas, faltó registrar…"
          />
        </div>

        <Button
          className="h-14 text-base"
          disabled={pending || counted === null}
          onClick={() => void cerrar()}
        >
          {pending
            ? "Cerrando…"
            : confirmOpenOrders
              ? "Cerrar de todas formas"
              : "Cerrar caja"}
        </Button>
      </CardContent>
    </Card>
  );
}
