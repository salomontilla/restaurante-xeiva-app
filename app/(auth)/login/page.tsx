import { redirect } from "next/navigation";

import { Wordmark } from "@/components/layout/wordmark";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/modules/auth/components/login-form";
import { getSessionProfile } from "@/modules/auth/guards";
import { HOME_BY_ROLE } from "@/modules/auth/types";

export const metadata = { title: "Entrar · Xeiva" };

export default async function LoginPage() {
  // Si ya hay sesión, no tiene sentido mostrar el login.
  const profile = await getSessionProfile();
  if (profile) redirect(HOME_BY_ROLE[profile.role]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-4">
      {/* La marca va fuera de la Card: es la única pantalla donde el sistema se presenta. */}
      <Wordmark size="lg" showTagline className="items-center text-center" />

      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Entrar</CardTitle>
          <CardDescription>Usa la cuenta que te dio el administrador</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </main>
  );
}
