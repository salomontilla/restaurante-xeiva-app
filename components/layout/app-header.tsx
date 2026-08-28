import { AppBar, BloqueUsuario } from "@/components/layout/app-bar";
import { LogoutButton } from "@/modules/auth/components/logout-button";
import { ROLE_LABEL, type Profile } from "@/modules/auth/types";

/**
 * La barra superior de Caja y del admin.
 *
 * NO lleva navegacion: los destinos estan en la barra flotante de abajo. Aqui solo hay
 * marca, quien eres y la salida.
 *
 * Salir vive DENTRO del bloque de identidad, no suelto al lado. Cerrar sesion es una
 * accion sobre la persona que esta usando la app, asi que pertenece a su tarjeta; suelto
 * en la barra quedaba a la misma distancia visual que la marca, que no tiene nada que
 * ver con el.
 *
 * Sigue siendo Server Component: recibe el perfil que el layout ya resolvio con
 * `requireRole`, sin volver a consultarlo.
 */
export function AppHeader({ profile }: { profile: Profile }) {
  return (
    <AppBar>
      <BloqueUsuario nombre={profile.full_name} rol={ROLE_LABEL[profile.role]}>
        <LogoutButton />
      </BloqueUsuario>
    </AppBar>
  );
}
