import { LoadingButton } from "@openheard/ui/components/interior/loading-button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@openheard/ui/components/dropdown-menu";
import { CaretDownIcon } from "@phosphor-icons/react";
import { createFileRoute, useLoaderData, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Row, SectionHead, Toggle } from "@/components/admin/panel";
import { saveWorkspace } from "@/functions/settings";
import { PageHead } from "@/routes/dashboard/settings";

export const Route = createFileRoute("/dashboard/settings/access")({
  head: () => ({ meta: [{ title: "Acceso · configuración" }] }),
  component: Access,
});

function Access() {
  const root = useLoaderData({ from: "__root__" });
  const router = useRouter();
  const ws = root.workspace;
  const [form, setForm] = useState({ whoCanPost: ws.whoCanPost, anonymousVoting: ws.anonymousVoting, requireApproval: ws.requireApproval, showRoadmap: ws.showRoadmap, showChangelog: ws.showChangelog });
  const dirty = Object.entries(form).some(([k, v]) => (ws as Record<string, unknown>)[k] !== v);

  function save() {
    saveWorkspace({ data: { name: ws.name, tagline: ws.tagline, theme: ws.theme === "light" ? "light" : "dark", poweredBy: ws.poweredBy, accent: ws.accent, ...form } })
      .then(() => router.invalidate())
      .catch((err) => toast.error(err instanceof Error ? err.message : "No se pudo guardar"));
  }

  return (
    <>
      <PageHead title="Acceso" sub="Quién puede hacer qué en el tablero público." />
      <SectionHead title="Publicar" />
      <Row label="Quién puede publicar" help="Los miembros son las personas de la página Equipo. Cualquiera significa cualquier usuario con sesión iniciada.">
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex h-[30px] items-center gap-2 rounded-md border border-input bg-card pr-2 pl-2.5 text-[13px] outline-none hover:bg-accent">
            {form.whoCanPost === "anyone" ? "Cualquiera con sesión" : "Solo miembros del equipo"} <CaretDownIcon className="size-2.5 text-faint" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            <DropdownMenuItem onClick={() => setForm({ ...form, whoCanPost: "anyone" })}>Cualquiera con sesión</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setForm({ ...form, whoCanPost: "members" })}>Solo miembros del equipo</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Row>
      <Row label="Requerir aprobación" help="Las publicaciones nuevas permanecen ocultas hasta que un administrador las apruebe.">
        <Toggle on={form.requireApproval} onChange={(v) => setForm({ ...form, requireApproval: v })} label="Requerir aprobación" />
      </Row>
      <Row label="Voto anónimo" help="Los visitantes votan una vez por navegador y pueden reclamar su voto al iniciar sesión. Llega con la próxima versión.">
        <Toggle on={form.anonymousVoting} onChange={(v) => setForm({ ...form, anonymousVoting: v })} label="Voto anónimo" />
      </Row>
      <div className="pt-7">
        <SectionHead title="Pestañas públicas" />
      </div>
      <Row label="Hoja de ruta" help="Ocúltala si no quieres prometer un orden.">
        <Toggle on={form.showRoadmap} onChange={(v) => setForm({ ...form, showRoadmap: v })} label="Mostrar hoja de ruta" />
      </Row>
      <Row label="Novedades" help="Ocúltalas hasta que hayas lanzado algo.">
        <Toggle on={form.showChangelog} onChange={(v) => setForm({ ...form, showChangelog: v })} label="Mostrar novedades" />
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
