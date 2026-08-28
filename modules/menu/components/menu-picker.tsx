"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { toast } from "sonner";

import { ActionBar, Aviso, PageHead, Section, Volver } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { Icono } from "@/components/ui/icon";
import { db } from "@/modules/offline/db";
import { addItem } from "@/modules/pedidos/drafts";

import { MenuPickerView } from "./menu-picker-view";

/**
 * La carta para el MESERO: se lee del caché de IndexedDB y lo elegido se escribe en el
 * borrador local, sin tocar la red.
 *
 * La pantalla en sí es `MenuPickerView`, compartida con Caja.
 */
export function MenuPicker({
  orderId,
  tableLabel,
  onDone,
}: {
  orderId: string;
  tableLabel: string;
  onDone: () => void;
}) {
  const menu = useLiveQuery(() => db.menu.get("current"), [], undefined);
  const [added, setAdded] = useState(0);

  const cabecera = (
    <PageHead
      back={<Volver onClick={onDone}>Mesa {tableLabel}</Volver>}
      title="Carta"
      icono="carta"
      /* Qué mesa se está llenando, siempre a la vista: es lo que evita agregarle un
         plato a la mesa de al lado después de dos minutos buscando en la carta. */
      meta={`Estás llenando la mesa ${tableLabel}`}
    />
  );

  if (menu === undefined) {
    return (
      <>
        {cabecera}
        <Aviso icono="reloj">Cargando la carta…</Aviso>
      </>
    );
  }

  return (
    <>
      {cabecera}

      <Section>
        <MenuPickerView
          categories={menu?.categories ?? []}
          items={menu?.items ?? []}
          emptyMessage="La carta no está guardada en este celular todavía. Conéctate una vez al WiFi para descargarla."
          onPick={async ({ item, variant, unitPrice, note }) => {
            await addItem(orderId, {
              menuItemId: item.id,
              variantId: variant?.id ?? null,
              itemName: item.name,
              variantName: variant?.name ?? null,
              // Precio solo para pintar: el servidor lo resuelve y lo congela él mismo,
              // así que una carta cacheada vieja no puede cobrar de menos.
              unitPrice,
              note,
            });
            setAdded((n) => n + 1);

            // Confirmación corta: sin esto, agregar un plato con observación no da
            // ninguna señal de que la observación quedó guardada.
            toast.success(note ? `${item.name} · ${note}` : item.name, { duration: 1600 });
          }}
        />
      </Section>

      {/*
       * El botón de salir de la carta va anclado abajo y NO al final de la lista: con
       * ochenta platos, terminar de pedir obligaría a hacer scroll hasta el fondo.
       */}
      <ActionBar>
        <Button size="lg" className="w-full" onClick={onDone}>
          <Icono nombre="listo" />
          {added > 0 ? `Listo · ${added} agregado${added === 1 ? "" : "s"}` : "Listo"}
        </Button>
      </ActionBar>
    </>
  );
}
