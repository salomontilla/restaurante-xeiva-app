import type { Ticket } from "../caja-actions";
import { unifyItems } from "../unify-items";

/**
 * La comanda que se lleva en papel a Cocina.
 *
 * Se imprime en térmica de 80mm (~48 caracteres por línea, ver globals.css). Lo que manda
 * es que se lea rápido en una cocina con prisa y ruido, de ahí la letra grande para la
 * cantidad y el plato. En 72mm de ancho útil los tamaños de pantalla no caben, así que
 * las clases `print:` los bajan: lo que se ve en el navegador es una vista previa, no
 * el papel.
 *
 * Cuando es una ADICIÓN lo dice enorme arriba: es la diferencia entre preparar dos
 * platos nuevos y volver a preparar toda la mesa.
 */
export function KitchenTicket({ ticket }: { ticket: Ticket }) {
  const printedAt = new Date(ticket.printed_now_at);
  const items = unifyItems(ticket.items);

  return (
    <article className="ticket mx-auto w-full max-w-lg bg-white p-6 text-black print:p-0">
      <header className="border-b-2 border-black pb-3">
        {ticket.is_addition ? (
          <p className="mb-2 border-2 border-black px-2 py-1 text-center text-2xl font-black uppercase print:text-xl">
            Adición
          </p>
        ) : null}

        <h1 className="text-4xl font-black print:text-3xl">Mesa {ticket.order.table_label}</h1>
        <p className="text-lg font-bold print:text-base">{ticket.dining_room}</p>

        <div className="mt-2 flex items-baseline justify-between border-t border-dashed border-black pt-2">
          <p className="text-2xl font-black uppercase tracking-wide print:text-xl">
            {ticket.waiter ? `Mesero: ${ticket.waiter}` : "Sin mesero"}
          </p>
          <span className="text-sm font-semibold tabular-nums">
            {printedAt.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
      </header>

      <ul className="divide-y-2 divide-dashed divide-black">
        {items.map((item, index) => (
          <li key={item.id ?? index} className="flex gap-4 py-3 print:gap-2 print:py-2">
            <span className="w-12 shrink-0 text-3xl font-black tabular-nums print:w-8 print:text-2xl">
              {item.qty}
            </span>
            <span className="flex-1">
              <span className="block text-2xl leading-tight font-bold print:text-lg">
                {item.item_name}
              </span>
              {item.variant_name ? (
                <span className="block text-xl print:text-base">{item.variant_name}</span>
              ) : null}
              {item.note ? (
                <span className="mt-1 block border-l-4 border-black pl-2 text-lg font-semibold uppercase print:text-sm">
                  {item.note}
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>

      {items.length === 0 ? (
        <p className="py-6 text-center text-lg">No hay nada nuevo por preparar.</p>
      ) : null}

      {ticket.order.note ? (
        <p className="mt-4 border-2 border-black p-2 text-lg print:text-sm">
          <span className="font-bold uppercase">Mesa: </span>
          {ticket.order.note}
        </p>
      ) : null}

      <footer className="mt-4 border-t-2 border-black pt-2 text-center text-xs">
        {ticket.restaurant?.name} · {printedAt.toLocaleDateString("es-CO")}
      </footer>
    </article>
  );
}
