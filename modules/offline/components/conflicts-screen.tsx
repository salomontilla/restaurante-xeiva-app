"use client";

import { useLiveQuery } from "dexie-react-hooks";

import { Aviso, PageHead, Pildora, Section, Volver } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { Icono } from "@/components/ui/icon";

import { db, type OutboxOp } from "../db";
import { discardOp, retargetOp } from "../outbox";
import { requestFlush } from "../sync-engine";

/**
 * Envíos que el servidor rechazó por una razón de negocio.
 *
 * Reintentar no cambiaría la respuesta, así que la decisión es de una persona. Lo que
 * NO puede pasar es que un pedido desaparezca en silencio: por eso el badge del
 * encabezado los cuenta en rojo hasta que alguien los resuelva.
 */

const EXPLANATIONS: Record<string, { title: string; detail: string }> = {
  TABLE_ALREADY_OPEN: {
    title: "La mesa ya tenía otro pedido abierto",
    detail:
      "Mientras estabas sin señal, alguien más abrió un pedido en esta mesa. Puedes pasar tus platos a ese pedido.",
  },
  ORDER_CLOSED: {
    title: "La mesa ya se cobró",
    detail:
      "Caja cerró y cobró esta mesa antes de que llegara tu envío. Si los platos se sirvieron, avísale a Caja para que los agregue.",
  },
  FORBIDDEN: {
    title: "Ya no es tu mesa",
    detail: "La mesa quedó asignada a otra persona. Avísale para que agregue estos platos.",
  },
  ALL_CHECKS_PAID: {
    title: "Todas las cuentas ya se pagaron",
    detail: "No se pueden agregar más platos a esta mesa.",
  },
  SERVER_ERROR: {
    title: "El servidor rechazó el envío",
    detail: "Puedes reintentar. Si vuelve a fallar, avísale al administrador.",
  },
};

export function ConflictsScreen({ onBack }: { onBack: () => void }) {
  const conflicts = useLiveQuery(
    () => db.outbox.where("status").equals("conflict").sortBy("createdAt"),
    [],
    undefined,
  );

  if (conflicts === undefined) return null;

  if (conflicts.length === 0) {
    return (
      <>
        <PageHead
          back={<Volver onClick={onBack}>Mis mesas</Volver>}
          title="Sin resolver"
          icono="listo"
          meta="Todo lo que escribiste llegó a Caja"
        />
        <Section>
          <Aviso
            icono="sincronizado"
            action={
              <Button variant="tonal" onClick={onBack}>
                <Icono nombre="atras" tamano="0.8em" />
                Volver a las mesas
              </Button>
            }
          >
            No hay ningún envío sin resolver. Todos tus pedidos salieron del celular.
          </Aviso>
        </Section>
      </>
    );
  }

  return (
    <>
      <PageHead
        back={<Volver onClick={onBack}>Mis mesas</Volver>}
        title="Sin resolver"
        icono="aviso"
        meta={
          conflicts.length === 1
            ? "1 envío que el servidor rechazó y necesita una decisión"
            : `${conflicts.length} envíos que el servidor rechazó y necesitan una decisión`
        }
      />

      {conflicts.map((op) => (
        <ConflictCard key={op.opId} op={op} />
      ))}
    </>
  );
}

function ConflictCard({ op }: { op: OutboxOp }) {
  const explanation = EXPLANATIONS[op.conflictCode ?? ""] ?? {
    title: "No se pudo enviar",
    detail: op.lastError ?? "Ocurrió un problema al enviar estos platos.",
  };

  // En el caso "la mesa ya tenía otro pedido", el motor guardó el id de ESE pedido para
  // poder mover las líneas sin volver a preguntarle al servidor. Las líneas conservan su
  // uuid, así que reenviarlas sigue siendo idempotente.
  const mergeTargetId = op.conflictCode === "TABLE_ALREADY_OPEN" ? op.lastError : null;

  const platos = op.payload.items.reduce((n, i) => n + i.qty, 0);

  return (
    <Section>
      <div className="flex items-start gap-3">
        {/* El recuadro de aviso no es decoración: es lo que separa esto de una
            tarjeta informativa cualquiera. Aquí hay una decisión que tomar. */}
        <span
          aria-hidden
          className="bg-destructive/10 text-destructive flex size-10 shrink-0 items-center justify-center rounded-[var(--r-sm)]"
        >
          <Icono nombre="aviso" tamano="1.3rem" />
        </span>

        <div className="flex min-w-0 flex-col gap-1">
          <span className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-base leading-tight font-bold">
              {explanation.title}
            </h2>
            <Pildora tono="ocupado">Mesa {op.tableLabel}</Pildora>
          </span>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {explanation.detail}
          </p>
        </div>
      </div>

      {/* Qué hay en juego, en una línea: el mesero quiere saber cuánta comida
          está esperando una decisión suya, no la lista de identificadores. */}
      <p className="hundido flex items-center gap-2 px-4 py-3 text-sm">
        <Icono nombre="plato" className="text-muted-foreground" />
        <span className="cifra">{platos}</span>
        {platos === 1 ? "plato pendiente de enviar" : "platos pendientes de enviar"}
      </p>

      <div className="flex flex-col gap-2 sm:flex-row">
        {mergeTargetId ? (
          <Button
            className="flex-1"
            onClick={async () => {
              await retargetOp(op.opId, mergeTargetId);
              requestFlush();
            }}
          >
            <Icono nombre="enviar" />
            Pasar al pedido de esa mesa
          </Button>
        ) : (
          <Button
            className="flex-1"
            onClick={async () => {
              await db.outbox.update(op.opId, {
                status: "pending",
                conflictCode: null,
                lastError: null,
              });
              requestFlush();
            }}
          >
            <Icono nombre="actualizar" />
            Reintentar
          </Button>
        )}

        {/* Descartar es destructivo —esos platos se pierden— así que va delineado
            y nunca relleno: se distingue de la salida normal por SILUETA. */}
        <Button variant="destructive" onClick={() => void discardOp(op.opId)}>
          <Icono nombre="eliminar" />
          Descartar
        </Button>
      </div>
    </Section>
  );
}
