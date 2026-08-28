import { redirect } from "next/navigation";

import { Wordmark } from "@/components/layout/wordmark";
import { IlustracionRestaurante } from "@/modules/auth/components/ilustracion-restaurante";
import { LoginForm } from "@/modules/auth/components/login-form";
import { getSessionProfile } from "@/modules/auth/guards";
import { HOME_BY_ROLE } from "@/modules/auth/types";

export const metadata = { title: "Entrar · Xeiva" };

/**
 * La única pantalla donde el sistema se presenta.
 *
 * ESTRUCTURA: fondo con degradado, y encima UNA tarjeta partida en dos mitades — la
 * izquierda con la marca y la ilustración, la derecha con el formulario.
 *
 * En celular la mitad ilustrada NO desaparece: se convierte en una franja corta arriba.
 * Quitarla del todo dejaría el teléfono con un formulario flotando sobre un degradado,
 * que es justo la pantalla aburrida de la que veníamos. Lo que se recorta es su ALTURA,
 * no su presencia.
 *
 * El degradado del fondo se construye con tres manchas radiales de la propia rampa de
 * marca en vez de un `linear-gradient` de dos colores. Un degradado lineal de esquina a
 * esquina es exactamente lo que sale por defecto en cualquier pantalla generada; tres
 * manchas desplazadas producen una luz que no tiene dirección obvia.
 */
export default async function LoginPage() {
  // Si ya hay sesión, no tiene sentido mostrar el login.
  const profile = await getSessionProfile();
  if (profile) redirect(HOME_BY_ROLE[profile.role]);

  return (
    <main
      className="flex min-h-full flex-1 items-center justify-center p-4 sm:p-8"
      style={{
        background:
          [
            "radial-gradient(58% 46% at 12% 8%, oklch(0.93 0.055 22) 0%, transparent 62%)",
            "radial-gradient(52% 44% at 88% 6%, oklch(0.945 0.05 48) 0%, transparent 60%)",
            "radial-gradient(64% 52% at 96% 72%, oklch(0.935 0.045 12) 0%, transparent 64%)",
            "radial-gradient(70% 56% at 4% 88%, oklch(0.95 0.035 35) 0%, transparent 62%)",
            "radial-gradient(90% 70% at 50% 50%, oklch(0.99 0.008 30) 0%, transparent 70%)",
            "linear-gradient(180deg, oklch(0.985 0.006 30) 0%, oklch(0.965 0.012 25) 100%)",
          ].join(", "),
      }}
    >
      <div className="tarjeta aparecer grid w-full max-w-4xl overflow-hidden shadow-[var(--sombra-3)] md:grid-cols-[1.05fr_1fr]">
        {/* ── Mitad de marca ────────────────────────────────────────────────── */}
        <section
          className="relative flex flex-col justify-between gap-6 overflow-hidden p-7 sm:p-9"
          style={{
            background:
              "linear-gradient(160deg, var(--marca-600) 0%, var(--marca-700) 55%, var(--marca-900) 100%)",
          }}
        >
          {/* Anillos muy tenues: dan textura al bloque de color sin dibujar nada. */}
          <span
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full border-[36px] border-white/8"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-20 -left-16 size-48 rounded-full border-[28px] border-white/6"
          />

          <div className="relative flex flex-col gap-4">
            <Wordmark size="lg" tono="claro" />
            <div className="flex flex-col gap-2">
              <h1 className="text-[1.75rem] leading-tight text-white sm:text-[2.1rem]">
                El turno empieza aquí.
              </h1>
              <p className="max-w-xs text-sm leading-relaxed text-white/75">
                Toma pedidos desde el celular, cobra en Caja y revisa las ventas del día.
                Todo en un mismo sitio.
              </p>
            </div>
          </div>

          {/*
           * La ilustración se recorta en alto en celular (`h-40`) y crece en escritorio.
           * `object-bottom` la ancla abajo para que al recortarse se pierda el cielo y
           * no la mesa, que es lo que cuenta la escena.
           */}
          <IlustracionRestaurante className="relative -mb-2 h-40 w-full self-end object-bottom md:h-auto md:max-h-64" />
        </section>

        {/* ── Mitad del formulario ──────────────────────────────────────────── */}
        <section className="flex flex-col justify-center gap-7 p-7 sm:p-9">
          <div className="flex flex-col gap-1.5">
            <h2 className="text-2xl">Entrar</h2>
            <p className="text-muted-foreground text-sm">
              Usa la cuenta que te dio el administrador.
            </p>
          </div>

          <LoginForm />

        </section>
      </div>
    </main>
  );
}
