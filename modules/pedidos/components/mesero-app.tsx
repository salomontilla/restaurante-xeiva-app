"use client";

import { useCallback, useEffect, useState } from "react";

import { AppBar, BloqueUsuario } from "@/components/layout/app-bar";
import { BarraFlotante } from "@/components/layout/bottom-nav";
import { Page } from "@/components/layout/page";
import { ConflictsScreen } from "@/modules/offline/components/conflicts-screen";
import { MeseroLogout } from "@/modules/offline/components/mesero-logout";
import { ServiceWorkerRegistrar } from "@/modules/offline/components/service-worker-registrar";
import { SyncBadge } from "@/modules/offline/components/sync-badge";
import type { CachedTable } from "@/modules/offline/db";
import { OfflineProvider, useOffline } from "@/modules/offline/offline-provider";
import { MenuPicker } from "@/modules/menu/components/menu-picker";

import { openDraft } from "../drafts";
import { OrderScreen } from "./order-screen";
import { TablesScreen } from "./tables-screen";

type View =
  | { screen: "tables" }
  | { screen: "order"; tableId: string; tableLabel: string }
  | { screen: "menu"; tableId: string; tableLabel: string; orderId: string }
  | { screen: "conflicts" };

/**
 * La app del mesero.
 *
 * DECISIÓN IMPORTANTE: la navegación interna NO usa el router de Next. Es una sola ruta
 * (`/mesero`) con estado de vista en el cliente, y el botón "atrás" del celular funciona
 * porque se empuja el historial con `history.pushState` a mano.
 *
 * ¿Por qué? Porque navegar con el router de Next pide al servidor la carga RSC de la
 * ruta nueva, y el mesero pierde señal a mitad de un pedido. Con este esquema, una vez
 * cargada la app, moverse entre mesas, carta y pedido no toca la red para nada.
 *
 * El guard de rol sigue estando en el servidor, pero corre UNA sola vez: al entrar.
 */
export function MeseroApp({ waiterId, waiterName }: { waiterId: string; waiterName: string }) {
  return (
    <OfflineProvider>
      <ServiceWorkerRegistrar />
      <MeseroShell waiterId={waiterId} waiterName={waiterName} />
    </OfflineProvider>
  );
}

function MeseroShell({ waiterId, waiterName }: { waiterId: string; waiterName: string }) {
  const [view, setView] = useState<View>({ screen: "tables" });
  const { conflictCount } = useOffline();

  useEffect(() => {
    // Se marca la entrada actual del historial para que el primer "atrás" vuelva a las
    // mesas en vez de salirse de la aplicación.
    window.history.replaceState({ xeivaView: { screen: "tables" } }, "");

    const onPopState = (event: PopStateEvent) => {
      const next = (event.state as { xeivaView?: View } | null)?.xeivaView;
      setView(next ?? { screen: "tables" });
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((next: View) => {
    window.history.pushState({ xeivaView: next }, "");
    setView(next);
  }, []);

  const goBack = useCallback(() => window.history.back(), []);

  const onOpenTable = useCallback(
    async (table: CachedTable) => {
      // El borrador se crea antes de pintar la pantalla: si el celular se apaga en este
      // instante, la mesa ya quedó abierta localmente.
      await openDraft(table);
      navigate({ screen: "order", tableId: table.tableId, tableLabel: table.tableLabel });
    },
    [navigate],
  );

  /*
   * La barra flotante solo se pinta en la pantalla de mesas.
   *
   * En el pedido y en la carta, el borde inferior lo ocupa la barra de acción —"Enviar
   * pedido", "Listo"— y dos barras apiladas en un celular dejan la lista viéndose por
   * una rendija. Para salir de esas pantallas está la vuelta atrás del encabezado, que
   * es además lo que espera cualquiera dentro de un flujo.
   */
  const enMesas = view.screen === "tables";

  return (
    <>
      {/*
       * LA MISMA FRANJA QUE CAJA Y EL ADMIN. Antes el mesero se pintaba una propia —sin
       * marca, con el botón de atrás y el título dentro— y era la única de las tres
       * vistas que no se parecía a las otras dos.
       *
       * La marca NO es enlace: la navegación de esta vista es de cliente y un `<Link>`
       * pediría al servidor una carga que puede no llegar sin señal.
       */}
      <AppBar hrefInicio={null}>
        <SyncBadge onShowConflicts={() => navigate({ screen: "conflicts" })} />
        <BloqueUsuario nombre={waiterName} rol="Mesero">
          <MeseroLogout />
        </BloqueUsuario>
      </AppBar>

      <Page className={enMesas ? undefined : "pb-44"}>
        {view.screen === "tables" ? (
          <TablesScreen waiterId={waiterId} onOpenTable={(table) => void onOpenTable(table)} />
        ) : null}

        {view.screen === "order" ? (
          <OrderScreen
            tableId={view.tableId}
            tableLabel={view.tableLabel}
            onBack={goBack}
            onAddItems={(orderId) =>
              navigate({
                screen: "menu",
                tableId: view.tableId,
                tableLabel: view.tableLabel,
                orderId,
              })
            }
          />
        ) : null}

        {view.screen === "menu" ? (
          <MenuPicker orderId={view.orderId} tableLabel={view.tableLabel} onDone={goBack} />
        ) : null}

        {view.screen === "conflicts" ? <ConflictsScreen onBack={goBack} /> : null}
      </Page>

      {enMesas ? (
        <BarraFlotante
          activo="mesas"
          items={[
            { clave: "mesas", label: "Mis mesas", icono: "mesas", onClick: () => {} },
            ...(conflictCount > 0
              ? [
                  {
                    clave: "conflictos",
                    label: "Sin resolver",
                    icono: "aviso" as const,
                    insignia: conflictCount,
                    onClick: () => navigate({ screen: "conflicts" }),
                  },
                ]
              : []),
          ]}
        />
      ) : null}
    </>
  );
}
