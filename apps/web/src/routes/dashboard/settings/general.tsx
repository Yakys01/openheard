import { LoadingButton } from "@openheard/ui/components/interior/loading-button";
import { createFileRoute, useLoaderData, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Row, SectionHead } from "@/components/admin/panel";
import { saveWorkspace } from "@/functions/settings";
import { PageHead } from "@/routes/dashboard/settings";

export const Route = createFileRoute("/dashboard/settings/general")({
  head: () => ({ meta: [{ title: "General · configuración" }] }),
  component: General,
});

const input = "h-8 w-[280px] rounded-lg border border-input bg-card px-2.5 text-[13px] outline-none placeholder:text-faint focus:border-ring/60";

function General() {
  const root = useLoaderData({ from: "__root__" });
  const router = useRouter();
  const ws = root.workspace;
  const [name, setName] = useState(ws.name);
  const [tagline, setTagline] = useState(ws.tagline);
  const dirty = name !== ws.name || tagline !== ws.tagline;

  function save() {
    saveWorkspace({ data: { name, tagline, theme: ws.theme === "light" ? "light" : "dark", poweredBy: ws.poweredBy, requireApproval: ws.requireApproval, accent: ws.accent } })
      .then(() => router.invalidate())
      .catch((err) => toast.error(err instanceof Error ? err.message : "No se pudo guardar"));
  }

  return (
    <>
      <PageHead title="General" sub="Lo que ven los visitantes en la parte superior de cada página pública." />
      <SectionHead title="Espacio de trabajo" />
      <Row label="Nombre" help="Se muestra junto al logo y en el título de la página.">
        <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Nombre del espacio de trabajo" className={input} />
      </Row>
      <Row label="Lema" help="Una línea bajo el título del tablero. Déjala vacía para ocultarla.">
        <input value={tagline} onChange={(e) => setTagline(e.target.value)} aria-label="Lema" className={input} />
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
