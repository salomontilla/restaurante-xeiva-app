"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Icono } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getBrowserClient } from "@/lib/supabase/browser";

/**
 * El login usa el cliente de NAVEGADOR a propósito, no una Server Action.
 *
 * `createBrowserClient` de @supabase/ssr guarda la sesión en cookies, así que después
 * de entrar el servidor también la ve y los guards de los layouts funcionan. Y como el
 * token queda en el navegador, el mesero puede seguir hablando directo con Postgres
 * aunque el servidor de Next no esté disponible — que es todo el punto del diseño
 * offline (ver docs/architecture.md → Acceso a datos).
 *
 * Tras entrar se navega a `/`, que redirige según el rol.
 */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verClave, setVerClave] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const supabase = getBrowserClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (authError) {
      // No se distingue "correo no existe" de "clave incorrecta": no hay razón para
      // ayudar a enumerar usuarios, y para el personal el mensaje útil es el mismo.
      setError(
        authError.message === "Failed to fetch"
          ? "Sin conexión con el servidor. Revisa el WiFi."
          : "Correo o contraseña incorrectos.",
      );
      setPending(false);
      return;
    }

    router.replace("/");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email" className="rotulo">
          Correo
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          autoCapitalize="none"
          placeholder="mesero@xeiva.local"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password" className="rotulo">
          Contraseña
        </Label>

        <div className="relative">
          <Input
            id="password"
            name="password"
            type={verClave ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pr-14"
          />
          {/*
           * Mostrar la contraseña no es un adorno: el personal escribe en un celular,
           * de pie y con prisa, y sin poder verla el segundo intento fallido lleva a
           * pedirle la clave al administrador.
           */}
          <button
            type="button"
            onClick={() => setVerClave((v) => !v)}
            className="text-muted-foreground hover:bg-muted hover:text-foreground absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full transition-colors"
          >
            <Icono
              nombre={verClave ? "candado" : "persona"}
              titulo={verClave ? "Ocultar la contraseña" : "Mostrar la contraseña"}
            />
          </button>
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="bg-destructive/8 text-destructive flex items-start gap-2.5 rounded-[var(--r-sm)] px-4 py-3 text-sm"
        >
          <span aria-hidden className="mt-0.5 shrink-0">
            <Icono nombre="aviso" tamano="1.05rem" />
          </span>
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full">
        {pending ? "Entrando…" : "Entrar"}
        {!pending ? <Icono nombre="adelante" tamano="0.8em" /> : null}
      </Button>
    </form>
  );
}
