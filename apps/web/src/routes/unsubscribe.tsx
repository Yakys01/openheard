import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { EmailLinkPage } from "@/components/email-link-page";
import { unsubscribe } from "@/functions/notifications";

export const Route = createFileRoute("/unsubscribe")({
  validateSearch: (s: Record<string, unknown>) => ({ t: typeof s.t === "string" ? s.t : "" }),
  head: () => ({ meta: [{ title: "Cancelar suscripción" }, { name: "robots", content: "noindex" }] }),
  component: UnsubscribePage,
});

type Result = Awaited<ReturnType<typeof unsubscribe>>;

const WHAT = { status: "novedades de las publicaciones que votaste, comentaste o escribiste", changelog: "correos de Novedades" } as const;

// Runs from the browser, not the loader, so a mail scanner that fetches the
// link without running scripts does not unsubscribe anyone.
function UnsubscribePage() {
  const { t } = Route.useSearch();
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!t) return setResult({ ok: false });
    unsubscribe({ data: { t } }).then(setResult, () => setResult({ ok: false }));
  }, [t]);

  if (!result) return <EmailLinkPage title="Cancelando suscripción" body="Un momento." />;
  if (!result.ok) return <EmailLinkPage title="Este enlace no funciona" body="Puede que se haya copiado de forma incompleta. Usa el enlace del correo más reciente." />;
  return (
    <EmailLinkPage
      title="Cancelaste tu suscripción"
      body={`${result.workspaceName} dejará de enviarte ${WHAT[result.kind]}. ¿Cambiaste de opinión? Vuelve a activarlo en tu configuración de notificaciones o en la página de Novedades.`}
    />
  );
}
