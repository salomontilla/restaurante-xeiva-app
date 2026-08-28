import { Page, Pildora, Section } from "@/components/layout/page";
import { Icono } from "@/components/ui/icon";
import { asignarEstilos } from "@/modules/menu/categoria-estilo";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { setCategoryActive, setMenuItemActive, setVariantActive } from "@/modules/menu/actions";
import {
  CreateCategoryDialog,
  CreateMenuItemDialog,
  CreateVariantDialog,
  EditCategoryDialog,
  EditMenuItemDialog,
  EditVariantDialog,
} from "@/modules/menu/components/dialogs";
import { AdminNote, AdminPageHeader } from "@/modules/admin/components/page-header";
import { listCategories, listMenuItems, type MenuItemWithVariants } from "@/modules/menu/queries";
import { ToggleActive } from "@/modules/salones-mesas/components/toggle-active";

export const metadata = { title: "Carta · Xeiva" };

/**
 * La carta.
 *
 * UNA CATEGORÍA = UN PANEL, y dentro los platos como FILAS, no como tarjetas grandes en
 * dos columnas.
 *
 * El cambio no es estético. Con tarjetas de dos columnas, cada plato ocupaba el alto de
 * su contenido más largo, así que la rejilla quedaba dentada y una carta de cuarenta
 * platos eran cuarenta cajas del mismo peso visual sin ningún orden interno. Como filas
 * dentro del panel de su categoría, la carta se recorre de arriba abajo igual que la
 * carta de papel: la categoría manda, el plato es una línea, y el precio queda alineado
 * en columna a la derecha — que es como se compara un precio con otro.
 *
 * Las variantes van como CHIPS en la propia fila. Antes eran una sublista con separador
 * dentro de la tarjeta: tres niveles de anidamiento para decir "media porción, 16.000".
 */
export default async function MenuPage() {
  const [categories, items] = await Promise.all([listCategories(), listMenuItems()]);

  // Los platos sin categoría van al final, en su propio grupo.
  const groups: { id: string | null; name: string; items: MenuItemWithVariants[] }[] = [
    ...categories.map((category) => ({
      id: category.id,
      name: category.name,
      items: items.filter((item) => item.category_id === category.id),
    })),
    {
      id: null,
      name: "Sin categoría",
      items: items.filter((item) => item.category_id === null),
    },
  ].filter((group) => group.items.length > 0 || group.id !== null);

  /*
   * Los tonos se reparten mirando la lista COMPLETA: dos categorías nunca comparten
   * color, ni siquiera cuando el nombre las manda a la misma regla ("Bebidas frías" y
   * "Bebidas calientes" llevan la misma copa pero distinto tono).
   */
  const estilos = asignarEstilos(
    groups.map((g) => ({ clave: g.id ?? "sin-categoria", nombre: g.id ? g.name : null })),
  );

  return (
    <Page>
      <AdminPageHeader
        href="/admin/menu"
        description={
          items.length === 0
            ? "La carta está vacía"
            : `${items.length} ${items.length === 1 ? "plato" : "platos"} en ${categories.length} ${categories.length === 1 ? "categoría" : "categorías"}`
        }
        action={
          <>
            <CreateCategoryDialog />
            <CreateMenuItemDialog categories={categories} />
          </>
        }
      />

      {items.length === 0 ? (
        <Section>
          <p className="text-muted-foreground py-8 text-center text-sm">
            La carta está vacía. Crea el primer plato para que el mesero tenga qué pedir.
          </p>
        </Section>
      ) : null}

      {groups.map((group) => {
        const category = categories.find((c) => c.id === group.id);

        const estilo = estilos.get(group.id ?? "sin-categoria")!;

        return (
          <Section
            key={group.id ?? "sin-categoria"}
            className={cn(estilo.tinte, estilo.edge)}
            contenidoClassName="gap-2"
          >
            {/* El encabezado de la categoría: icono, nombre y cuántos platos tiene. */}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <span className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden
                  className={cn(
                    "bg-card flex size-10 shrink-0 items-center justify-center rounded-[var(--r-sm)] shadow-[var(--sombra-1)]",
                    estilo.ink,
                  )}
                >
                  <Icono nombre={estilo.icono} tamano="1.3rem" />
                </span>

                <span className="flex min-w-0 flex-col">
                  <span className="flex flex-wrap items-center gap-2">
                    <h2 className={cn("font-heading truncate text-lg font-bold", estilo.ink)}>
                      {group.name}
                    </h2>
                    {category && !category.is_active ? <Pildora>De baja</Pildora> : null}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {group.items.length} {group.items.length === 1 ? "plato" : "platos"}
                  </span>
                </span>
              </span>

              {category ? (
                <span className="flex items-center gap-1">
                  <EditCategoryDialog category={category} />
                  <ToggleActive
                    id={category.id}
                    active={category.is_active}
                    action={setCategoryActive}
                    activeLabel="Baja"
                  />
                </span>
              ) : null}
            </div>

            {group.items.length === 0 ? (
              <p className="text-muted-foreground py-2 text-sm">Sin platos en esta categoría.</p>
            ) : null}

            <ul className="flex flex-col gap-2">
              {group.items.map((item) => {
                const variants = item.menu_item_variants.filter((v) => v.is_active);
                const inactiveVariants = item.menu_item_variants.filter((v) => !v.is_active);

                return (
                  <li
                    key={item.id}
                    className={cn(
                      "bg-card flex flex-col gap-2.5 rounded-[var(--r-md)] p-4 shadow-[var(--sombra-1)]",
                      item.is_active ? undefined : "opacity-60",
                    )}
                  >
                    {/* Fila 1: nombre y precio, con el precio alineado a la derecha para
                        poder compararlo en columna con el de arriba y el de abajo. */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-heading font-bold">{item.name}</span>
                          {item.is_active ? null : <Pildora>De baja</Pildora>}
                        </span>
                        {item.description ? (
                          <span className="text-muted-foreground text-xs leading-snug">
                            {item.description}
                          </span>
                        ) : null}
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <span className="cifra text-[0.9375rem]">
                          {formatMoney(item.base_price)}
                        </span>
                        <EditMenuItemDialog item={item} categories={categories} />
                        <ToggleActive
                          id={item.id}
                          active={item.is_active}
                          action={setMenuItemActive}
                          activeLabel="Baja"
                        />
                      </div>
                    </div>

                    {/* Fila 2: las porciones, como chips en la misma fila del plato. */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rotulo mr-1 text-[0.625rem]">Porciones</span>

                      {variants.length === 0 ? (
                        <span className="text-muted-foreground text-xs">Solo porción normal</span>
                      ) : (
                        variants.map((variant) => (
                          <span
                            key={variant.id}
                            className="hundido border-border flex items-center gap-1 rounded-full border py-0.5 pr-0.5 pl-3 text-xs"
                          >
                            <span className="font-semibold">{variant.name}</span>
                            <span className="cifra text-muted-foreground">
                              {formatMoney(variant.price)}
                            </span>
                            <EditVariantDialog variant={variant} />
                            <ToggleActive
                              id={variant.id}
                              active={variant.is_active}
                              action={setVariantActive}
                              activeLabel="Baja"
                            />
                          </span>
                        ))
                      )}

                      <CreateVariantDialog item={item} />

                      {inactiveVariants.length > 0 ? (
                        <details className="text-muted-foreground text-xs">
                          <summary className="cursor-pointer px-2 py-1">
                            {inactiveVariants.length} de baja
                          </summary>
                          <ul className="mt-1.5 flex flex-wrap gap-1.5">
                            {inactiveVariants.map((variant) => (
                              <li
                                key={variant.id}
                                className="hundido border-border flex items-center gap-1 rounded-full border py-0.5 pr-0.5 pl-3"
                              >
                                <span>{variant.name}</span>
                                <span className="cifra">{formatMoney(variant.price)}</span>
                                <ToggleActive
                                  id={variant.id}
                                  active={variant.is_active}
                                  action={setVariantActive}
                                />
                              </li>
                            ))}
                          </ul>
                        </details>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Section>
        );
      })}

      <AdminNote>
        El precio del plato es el de la porción normal. Las porciones más pequeñas se agregan
        como variantes, y el mesero solo las selecciona.
      </AdminNote>
    </Page>
  );
}
