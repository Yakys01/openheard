import { LoadingButton } from "@openheard/ui/components/interior/loading-button";
import { createFileRoute, useLoaderData, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Row, SectionHead } from "@/components/admin/panel";
import { Avatar } from "@/components/bits";
import { saveProfile } from "@/functions/settings";
import { PageHead } from "@/routes/dashboard/settings";

export const Route = createFileRoute("/dashboard/settings/profile")({
  head: () => ({ meta: [{ title: "Perfil · configuración" }] }),
  component: Profile,
});

function Profile() {
  const root = useLoaderData({ from: "__root__" });
  const router = useRouter();
  const me = root.user!;
  const [name, setName] = useState(me.name);
  const dirty = name.trim() !== me.name;

  function save() {
    saveProfile({ data: { name } })
      .then(() => router.invalidate())
      .catch((err) => toast.error(err instanceof Error ? err.message : "No se pudo guardar"));
  }

  return (
    <>
      <PageHead title="Perfil" sub="Cómo apareces en publicaciones y respuestas." />
      <SectionHead title="Tú" />
      <Row label="Foto" help="La carga llega con el soporte de imágenes.">
        <Avatar name={me.name} image={me.image} size={36} />
      </Row>
      <Row label="Nombre" help="Se muestra en tus comentarios y en la lista del equipo.">
        <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Nombre visible" className="h-8 w-[280px] rounded-lg border border-input bg-card px-2.5 text-[13px] outline-none focus:border-ring/60" />
      </Row>
      <Row label="Correo" help="Se usa para iniciar sesión. Cambiarlo llega con el soporte de correo.">
        <span className="text-[13px] text-muted-foreground">{me.email}</span>
      </Row>
      <div className="flex items-center justify-end gap-3 border-t pt-4">
        <span className="text-xs text-faint">{dirty ? "Cambios sin guardar" : "Guardado"}</span>
        <LoadingButton onAction={save} disabled={!dirty} successLabel="Guardado" onError={(err) => toast.error(err instanceof Error ? err.message : "No se pudo guardar")}>
          Guardar
        </LoadingButton>
      </div>
    </>
  );
}
