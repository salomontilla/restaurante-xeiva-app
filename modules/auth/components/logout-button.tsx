"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Icono } from "@/components/ui/icon";
import { getBrowserClient } from "@/lib/supabase/browser";

/**
 * Cierra sesión desde el navegador para que se borren las cookies Y el estado del
 * cliente de Supabase (incluida cualquier suscripción de Realtime abierta).
 *
 * Es un botón de icono con nombre accesible: va al lado del chip de usuario, donde el
 * contexto ya dice de quién es la sesión, y una palabra más en esa esquina compite con
 * el nombre. Es el ÚNICO icono de la app que va sin palabra, y por eso lleva `titulo`.
 */
export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onClick() {
    setPending(true);
    await getBrowserClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <Button
      variant="ghost"
      onClick={onClick}
      disabled={pending}
      size="icon-sm"
      className="bg-card text-muted-foreground hover:text-[var(--marca-700)] hover:bg-[var(--marca-50)] shadow-[var(--sombra-1)]"
    >
      <Icono nombre="salir" titulo={pending ? "Saliendo…" : "Salir"} />
    </Button>
  );
}
