import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

import { getServerClient } from "@/lib/supabase/server";

/**
 * RUTA TEMPORAL DE DIAGNÓSTICO — BORRAR cuando se resuelva el login.
 *
 * `getSessionProfile()` devuelve null por tres razones distintas y todas terminan igual:
 * de vuelta en /login. Esto separa cuál de las tres es, en el runtime de Vercel, que es
 * donde no se puede depurar desde fuera.
 *
 * Protegida con un token en la URL: sin él responde 404, como si no existiera. No es
 * seguridad de verdad —por eso hay que borrarla— pero evita que quede colgando abierta.
 *
 *     /api/diag?t=EL_TOKEN
 */
const TOKEN = "xeiva-diag-2026";

export async function GET(request: NextRequest) {
  if (request.nextUrl.searchParams.get("t") !== TOKEN) {
    return new NextResponse("Not found", { status: 404 });
  }

  const pasos: Record<string, unknown> = {};

  // ── 1. ¿Están las variables en el runtime del servidor? ────────────────────
  // Solo la forma, nunca el valor: esto se pega en chats.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  pasos["1_variables"] = {
    url: url ?? "AUSENTE",
    anon_presente: Boolean(anon),
    anon_formato: anon?.startsWith("eyJ") ? "JWT" : anon ? "otro" : "AUSENTE",
    anon_largo: anon?.length ?? 0,
  };

  // ── 2. ¿Llegan las cookies de sesión? ──────────────────────────────────────
  const store = await cookies();
  const sb = store.getAll().filter((c) => c.name.startsWith("sb-"));
  pasos["2_cookies"] = {
    nombres: sb.map((c) => c.name),
    // El largo importa: una cookie truncada por un límite de cabeceras se ve así.
    largos: sb.map((c) => c.value.length),
  };

  // ── 2b. La petición cruda a Supabase, tal como sale de Vercel ──────────────
  // `getUser()` solo dice "no es JSON válido" porque intenta parsear lo que recibe.
  // Esto muestra QUÉ recibe: el estado, el tipo y las cabeceras `cf-*`, que nombran
  // al producto de Cloudflare que está interceptando.
  try {
    const r = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: anon ?? "", Authorization: `Bearer ${anon ?? ""}` },
      cache: "no-store",
    });
    const cuerpo = await r.text();
    pasos["2b_fetch_directo"] = {
      status: r.status,
      content_type: r.headers.get("content-type"),
      server: r.headers.get("server"),
      cf_ray: r.headers.get("cf-ray"),
      cf_mitigated: r.headers.get("cf-mitigated"),
      // El <title> de una página de bloqueo de Cloudflare dice cuál es:
      // "Attention Required" = WAF · "Just a moment" = desafío JS.
      titulo: /<title>([^<]*)<\/title>/i.exec(cuerpo)?.[1] ?? null,
      cuerpo: cuerpo.slice(0, 300),
    };
  } catch (e) {
    pasos["2b_fetch_directo"] = { excepcion: e instanceof Error ? e.message : String(e) };
  }

  // ── 3. ¿El servidor puede validar la sesión? ───────────────────────────────
  // Es la llamada de red de Vercel a Supabase. Aquí se rompe casi siempre.
  try {
    const supabase = await getServerClient();
    const { data, error } = await supabase.auth.getUser();
    pasos["3_getUser"] = error
      ? { ok: false, error: error.message, status: error.status }
      : { ok: true, user_id: data.user?.id ?? null, email: data.user?.email ?? null };

    // ── 4. ¿Y leer el perfil con esa sesión? ────────────────────────────────
    if (data.user) {
      const { data: perfil, error: errPerfil } = await supabase
        .from("profiles")
        .select("id, full_name, role, is_active")
        .eq("id", data.user.id)
        .maybeSingle();

      pasos["4_perfil"] = errPerfil
        ? { ok: false, error: errPerfil.message, code: errPerfil.code }
        : perfil
          ? { ok: true, role: perfil.role, is_active: perfil.is_active }
          : { ok: false, error: "sin fila — el usuario no tiene perfil, o RLS lo oculta" };
    }
  } catch (e) {
    pasos["3_getUser"] = { ok: false, excepcion: e instanceof Error ? e.message : String(e) };
  }

  return NextResponse.json(pasos, { status: 200 });
}
