import { LoadingButton } from "@openheard/ui/components/interior/loading-button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@openheard/ui/components/dropdown-menu";
import { CaretDownIcon } from "@phosphor-icons/react";
import { createFileRoute, useLoaderData, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Row, SectionHead, Toggle } from "@/components/admin/panel";
import { saveWorkspace } from "@/functions/settings";
import { PageHead } from "@/routes/dashboard/settings";

export const Route = createFileRoute("/dashboard/settings/public-board")({
  head: () => ({ meta: [{ title: "Tablero público · configuración" }] }),
  component: PublicBoard,
});

function PublicBoard() {
  const root = useLoaderData({ from: "__root__" });
  const router = useRouter();
  const ws = root.workspace;
  const [theme, setTheme] = useState<"dark" | "light">(ws.theme === "light" ? "light" : "dark");
  const [poweredBy, setPoweredBy] = useState(ws.poweredBy);
  const dirty = theme !== (ws.theme === "light" ? "light" : "dark") || poweredBy !== ws.poweredBy;

  function save() {
    saveWorkspace({ data: { name: ws.name, tagline: ws.tagline, theme, poweredBy, requireApproval: ws.requireApproval, accent: ws.accent } })
      .then(() => router.invalidate())
      .catch((err) => toast.error(err instanceof Error ? err.message : "No se pudo guardar"));
  }

  return (
    <>
      <PageHead title="Tablero público" sub="Cómo se comporta el tablero para los visitantes." />
      <SectionHead title="Apariencia" />
      <Row label="Tema" help="Oscuro o claro para cada visitante.">
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex h-[30px] items-center gap-2 rounded-md border border-input bg-card pr-2 pl-2.5 text-[13px] capitalize outline-none hover:bg-accent">
            {theme === "dark" ? "Oscuro" : "Claro"} <CaretDownIcon className="size-2.5 text-faint" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-32">
            {(["dark", "light"] as const).map((t) => (
              <DropdownMenuItem key={t} className="capitalize" onClick={() => setTheme(t)}>
                {t === "dark" ? "Oscuro" : "Claro"}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </Row>
      <div className="pt-7">
        <SectionHead title="Pie de página" />
      </div>
      <Row label="Con tecnología de openheard" help="Crédito pequeño en el pie de página.">
        <Toggle on={poweredBy} onChange={setPoweredBy} label="Con tecnología de" />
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
