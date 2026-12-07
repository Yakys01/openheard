import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { EmailLinkPage } from "@/components/email-link-page";
import { confirmChangelog } from "@/functions/notifications";

export const Route = createFileRoute("/changelog_/confirm")({
  validateSearch: (s: Record<string, unknown>) => ({ t: typeof s.t === "string" ? s.t : "" }),
  head: () => ({ meta: [{ title: "Confirmar suscripción" }, { name: "robots", content: "noindex" }] }),
  component: ConfirmPage,
});

type Result = Awaited<ReturnType<typeof confirmChangelog>>;

// Confirms from the browser, so a link scanner cannot opt someone in.
function ConfirmPage() {
  const { t } = Route.useSearch();
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!t) return setResult({ ok: false });
    confirmChangelog({ data: { t } }).then(setResult, () => setResult({ ok: false }));
  }, [t]);

  if (!result) return <EmailLinkPage title="Confirmando" body="Un momento." />;
  if (!result.ok) return <EmailLinkPage title="Este enlace venció" body="Los enlaces de confirmación duran 7 días. Suscríbete de nuevo desde Novedades." />;
  return <EmailLinkPage title="Estás suscrito" body={`Un correo de ${result.workspaceName} cada vez que se lanza algo. Cada correo incluye un enlace para darte de baja.`} />;
}
