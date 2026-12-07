import { Button } from "@openheard/ui/components/button";
import { CopyIcon, PlusIcon } from "@phosphor-icons/react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { ClaudeLogo, CursorLogo, OpenAILogo } from "@/components/admin/agent-logos";
import { SectionHead, Toggle } from "@/components/admin/panel";
import { createApiKey, listApiKeys, revokeApiKey } from "@/functions/settings";
import { since } from "@/lib/time";
import { cn } from "@openheard/ui/lib/utils";
import { PageHead } from "@/routes/dashboard/settings";

export const Route = createFileRoute("/dashboard/settings/api-keys")({
  loader: () => listApiKeys(),
  head: () => ({ meta: [{ title: "Claves de API · configuración" }] }),
  component: ApiKeys,
});

function ApiKeys() {
  const { keys, workspaceName, rootDomain } = Route.useLoaderData();
  const router = useRouter();
  const [name, setName] = useState("");
  const [limited, setLimited] = useState(false);
  const scope = limited ? "workspace" : "account";
  const [fresh, setFresh] = useState<string | null>(null);
  const [freshScope, setFreshScope] = useState<Scope>("account");
  const [busy, setBusy] = useState(false);
  const live = keys.filter((k) => !k.revokedAt);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { key } = await createApiKey({ data: { name, scope } });
      setFresh(key);
      setFreshScope(scope);
      setName("");
      await router.invalidate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo crear la clave");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHead title="Claves de API" sub="Claves para la API HTTP, el servidor MCP y la CLI. Una clave actúa como tú en cada espacio de trabajo que administras y puede crear otras." />

      <form onSubmit={create} className="flex flex-col gap-3 pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre de la clave, p. ej. Claude en mi laptop" className="h-8 flex-1 rounded-lg border border-input bg-card px-2.5 text-[13px] outline-none placeholder:text-faint focus:border-ring/60" />
          <Button size="sm" type="submit" disabled={busy || !name.trim()}>
            <PlusIcon weight="bold" className="size-3" /> Crear clave
          </Button>
        </div>
        <div className="flex items-center gap-2.5">
          <Toggle on={limited} onChange={setLimited} label="Limitar a este espacio de trabajo" />
          <span className="text-[13px] font-semibold">Limitar a este espacio de trabajo</span>
          <span className="text-xs text-faint">Úsala para una clave que compartes con un compañero de equipo o un script.</span>
        </div>
      </form>

      <Connect fresh={fresh} scope={fresh ? freshScope : scope} rootDomain={rootDomain} onDone={() => setFresh(null)} />

      <SectionHead title="Claves activas" right={<span className="text-xs text-faint">{live.length}</span>} />
      {live.length === 0 ? <p className="border-t py-4 text-sm text-faint">Aún no hay claves.</p> : null}
      {live.map((k) => (
        <div key={k.id} className="flex items-center gap-3 border-t py-2.5">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-[13px] font-semibold">{k.name}</span>
            <span className="text-[11px] text-faint">
              {k.prefix}… · {k.scope === "account" ? "Todos tus espacios de trabajo" : `Solo ${workspaceName}`}
            </span>
          </div>
          <span className="text-xs text-faint">{k.lastUsedAt ? `usada ${since(k.lastUsedAt)}` : "sin usar"}</span>
          <span className="text-xs text-faint">creada {since(k.createdAt)}</span>
          <Button size="sm" variant="ghost" onClick={() => confirm(`¿Revocar "${k.name}"?`) && revokeApiKey({ data: { id: k.id } }).then(() => router.invalidate())}>
            Revocar
          </Button>
        </div>
      ))}
      <p className="pt-6 pb-8 text-xs text-faint">Envía una clave como token Bearer para llamar a la API HTTP o conectar el servidor MCP en /api/mcp.</p>
    </>
  );
}

function copy(text: string) {
  navigator.clipboard.writeText(text).then(
    () => toast.success("Copiado"),
    () => toast.error("No se pudo copiar. Selecciona el texto y cópialo a mano."),
  );
}

function CopyBlock({ label, help, text, disabled }: { label: string; help: string; text: string; disabled?: boolean }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-[13px] font-semibold">{label}</span>
          <span className="text-xs text-muted-foreground">{help}</span>
        </div>
        <Button size="sm" variant="secondary" onClick={() => copy(text)} disabled={disabled}>
          <CopyIcon className="size-3" /> Copiar
        </Button>
      </div>
      <div className={cn("max-h-36 overflow-y-auto rounded-md bg-background px-2.5 py-2 text-[12px]/5 wrap-anywhere whitespace-pre-wrap", disabled ? "text-faint" : "select-all")}>{text}</div>
    </div>
  );
}

type Agent = "claude" | "cursor" | "codex" | "other";

const AGENTS: { id: Agent; label: string; Logo: ((p: { className?: string }) => React.ReactNode) | null }[] = [
  { id: "claude", label: "Claude Code", Logo: ClaudeLogo },
  { id: "cursor", label: "Cursor", Logo: CursorLogo },
  { id: "codex", label: "Codex", Logo: OpenAILogo },
  { id: "other", label: "Otro", Logo: null },
];

type Scope = "workspace" | "account";

// Keys for all workspaces connect at the root domain; a key limited to one
// workspace keeps that workspace's own address.
function apiOrigin(scope: Scope, rootDomain: string | null) {
  const { protocol, hostname, port, origin } = window.location;
  if (scope === "account" && rootDomain && hostname.endsWith("." + rootDomain)) {
    return `${rootDomain === "localhost" ? protocol : "https:"}//${rootDomain}${port ? `:${port}` : ""}`;
  }
  return origin;
}

// What an agent does once connected. Step 1 differs per agent.
function setupPrompt(connect: string, scope: Scope) {
  return `Conecta openheard, nuestro tablero de sugerencias, y configúralo para este proyecto.

1. ${connect}
   Si las herramientas de openheard aún no aparecen, dime que te reinicie y luego continúa desde el paso 2.
2. ${scope === "account" ? "Llama a list_workspaces. Esta clave llega a todos los espacios de trabajo que administro. Si hay más de uno, pregúntame cuál usar para este proyecto y pásalo como workspace en cada llamada; create_workspace puede crear uno nuevo." : "Llama a get_workspace para comprobar la conexión."}
3. Configúralo: pregúntame por nuestro sitio web y luego usa match_website y apply_branding. Sugiere tableros y estados, y crea los que yo apruebe. Usa configure_widget para que coincida con nuestra marca. Usa get_widget_snippet para el framework de este código y añádelo una vez al layout raíz; muéstrame el diff.
4. Pregúntame antes de cualquier cosa pública o enviada por correo, y nunca escribas esta clave en un archivo versionado.`;
}

// Connecting an agent, per agent. A new key fills in here and is shown once.
function Connect({ fresh, scope, rootDomain, onDone }: { fresh: string | null; scope: Scope; rootDomain: string | null; onDone: () => void }) {
  const [agent, setAgent] = useState<Agent>("claude");
  // Set after mount: the server does not know which address the page is on.
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(apiOrigin(scope, rootDomain)), [scope, rootDomain]);
  const url = `${origin}/api/mcp`;
  const key = fresh ?? "<tu clave>";
  const header = `Authorization: Bearer ${key}`;
  const claudeCommand = `claude mcp add --transport http openheard ${url} --header "${header}"`;
  const cursorLink = `cursor://anysphere.cursor-deeplink/mcp/install?name=openheard&config=${origin ? btoa(JSON.stringify({ url, headers: { Authorization: `Bearer ${key}` } })) : ""}`;
  const codexConfig = `[mcp_servers.openheard]\nurl = "${url}"\nhttp_headers = { "Authorization" = "Bearer ${key}" }`;
  const off = !fresh;

  return (
    <div className={cn("mb-6 flex flex-col rounded-lg border", fresh ? "border-status-shipped/30 bg-status-shipped/5" : "bg-card")}>
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-[13px] font-semibold">{fresh ? "Tu clave está lista. Copia lo que necesites ahora; solo se muestra una vez." : "Conecta tu agente de IA"}</span>
          <span className="text-xs text-muted-foreground">
            {fresh ? "Elige tu agente y pega la instrucción. Se conecta solo y configura openheard." : scope === "account" ? "Crea una clave arriba y se rellenará aquí. Una clave llega a todos tus espacios de trabajo." : "Crea una clave arriba y se rellenará aquí. Esta clave solo llega a este espacio de trabajo."}
          </span>
        </div>
        {fresh ? (
          <Button size="sm" variant="ghost" onClick={onDone}>
            Listo
          </Button>
        ) : null}
      </div>

      <div className="flex gap-1 border-y px-3 py-1.5" role="tablist" aria-label="Agente">
        {AGENTS.map(({ id, label, Logo }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={agent === id}
            onClick={() => setAgent(id)}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs transition-colors",
              agent === id ? "bg-secondary font-semibold text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {Logo ? <Logo className="size-3.5" /> : null}
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4 px-4 py-3.5">
        {agent === "claude" ? (
          <>
            <CopyBlock label="Envía esto a Claude Code" help="Pégalo en un chat nuevo de tu proyecto. Claude conecta openheard y te guía por la configuración." text={setupPrompt(`Añade el servidor MCP de openheard: ejecuta  ${claudeCommand}`, scope)} disabled={off} />
            <CopyBlock label="O conéctalo tú mismo" help="Ejecútalo en una terminal y reinicia Claude Code." text={claudeCommand} disabled={off} />
          </>
        ) : null}
        {agent === "cursor" ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-[13px] font-semibold">Añadir a Cursor</span>
                <span className="text-xs text-muted-foreground">Abre Cursor e instala el servidor de openheard con tu clave.</span>
              </div>
              <Button size="sm" disabled={off} render={off ? undefined : <a href={cursorLink} />} nativeButton={off}>
                <CursorLogo className="size-3.5" /> Añadir a Cursor
              </Button>
            </div>
            <CopyBlock label="Luego envía esto a Cursor" help="Pégalo en el chat de Agent de tu proyecto." text={setupPrompt("El servidor MCP de openheard está instalado en Cursor. Comprueba que sus herramientas estén disponibles.", scope)} disabled={off} />
          </>
        ) : null}
        {agent === "codex" ? (
          <>
            <CopyBlock label="Añadir a ~/.codex/config.toml" help="Luego reinicia Codex." text={codexConfig} disabled={off} />
            <CopyBlock label="Luego envía esto a Codex" help="Pégalo en Codex en tu proyecto." text={setupPrompt("El servidor MCP de openheard está en ~/.codex/config.toml. Comprueba que sus herramientas estén disponibles.", scope)} disabled={off} />
          </>
        ) : null}
        {agent === "other" ? (
          <>
            <CopyBlock label="URL del servidor" help="Servidor MCP sobre HTTP con streaming." text={url} />
            <CopyBlock label="Encabezado" help="Envíalo con cada solicitud." text={header} disabled={off} />
            <CopyBlock label="Luego envía esto a tu agente" help="Cualquier agente compatible con MCP." text={setupPrompt(`Añade un servidor MCP HTTP llamado openheard con URL ${url} y el encabezado ${header}`, scope)} disabled={off} />
          </>
        ) : null}
        {fresh ? <CopyBlock label="Clave de API" help="Para la API HTTP u otras herramientas." text={fresh} /> : null}
      </div>
    </div>
  );
}
