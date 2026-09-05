import { formatMoney } from "@/lib/money";
import { unifyItems } from "@/modules/pedidos/unify-items";

import type { BillData } from "../actions";

/**
 * Ticket de la Cuenta / Pre-cuenta impreso en papel térmico de 80mm.
 *
 * Se entrega al cliente antes de pagar para que revise sus consumos y total,
 * o se usa en Caja como soporte para facturar.
 *
 * Aplica unificación x2 a platos idénticos sin nota, y muestra en renglones
 * separados los platos que tengan observaciones.
 */
export function BillTicket({ bill }: { bill: BillData }) {
  const now = new Date();
  const items = unifyItems(bill.items);
  const isSplit = bill.checks_total > 1;

  return (
    <article className="ticket mx-auto w-full max-w-sm bg-white p-6 text-black print:p-0">
      <header className="text-center">
        <h1 className="text-xl font-bold">{bill.restaurant?.name}</h1>
        {bill.restaurant?.address ? (
          <p className="text-sm">{bill.restaurant.address}</p>
        ) : null}
        {bill.restaurant?.phone ? <p className="text-sm">{bill.restaurant.phone}</p> : null}

        <p className="mt-2 border-y-2 border-black py-1 text-base font-black uppercase tracking-wider">
          Cuenta
        </p>
      </header>

      <div className="my-3 border-b border-dashed border-black pb-2 text-sm">
        <div className="flex justify-between">
          <span className="font-bold">Mesa {bill.order.table_label}</span>
          <span>{bill.dining_room}</span>
        </div>
        <div className="flex justify-between">
          <span>{now.toLocaleDateString("es-CO")}</span>
          <span>
            {now.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
        {bill.waiter ? <p>Atendió: {bill.waiter}</p> : null}
        {isSplit ? (
          <p className="mt-1 font-bold">
            {bill.check.seq ? `Cuenta ${bill.check.seq} de ${bill.checks_total}` : `Cuenta Total (${bill.checks_total} cuentas)`}
          </p>
        ) : null}
        {bill.order.note ? (
          <p className="mt-1 text-xs italic">Obs. mesa: {bill.order.note}</p>
        ) : null}
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-black text-left text-xs uppercase">
            <th className="pb-1 font-bold">Cant</th>
            <th className="pb-1 font-bold">Detalle</th>
            <th className="pb-1 text-right font-bold">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-dashed divide-neutral-300">
          {items.map((item, index) => (
            <tr key={index} className="align-top">
              <td className="w-7 pt-1.5 font-bold tabular-nums">{item.qty}</td>
              <td className="pt-1.5">
                <span className="font-medium">{item.item_name}</span>
                {item.variant_name ? (
                  <span className="block text-xs text-neutral-600">{item.variant_name}</span>
                ) : null}
                {item.note ? (
                  <span className="block text-xs font-semibold italic uppercase">
                    “{item.note}”
                  </span>
                ) : null}
              </td>
              <td className="pt-1.5 text-right font-semibold tabular-nums">
                {formatMoney(item.line_total)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-3 flex justify-between border-t-2 border-black pt-2 text-lg font-bold">
        <span>Total a Pagar</span>
        <span className="tabular-nums">{formatMoney(bill.check.total)}</span>
      </div>

      <div className="mt-4 border-t border-dashed border-black pt-2 text-center text-xs text-neutral-600">
        <p>Detalle de consumo para revisión y pago</p>
        {bill.restaurant?.receipt_footer ? (
          <p className="mt-1 font-medium">{bill.restaurant.receipt_footer}</p>
        ) : null}
      </div>
    </article>
  );
}
