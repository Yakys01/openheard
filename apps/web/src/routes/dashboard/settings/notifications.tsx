import { LoadingButton } from "@openheard/ui/components/interior/loading-button";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Row, SectionHead, Toggle } from "@/components/admin/panel";
import { getEmailPrefs, saveEmailPrefs } from "@/functions/notifications";
import { getNotificationPrefs, saveNotificationPrefs } from "@/functions/settings";
import { PageHead } from "@/routes/dashboard/settings";

export const Route = createFileRoute("/dashboard/settings/notifications")({
  loader: async () => ({ team: await getNotificationPrefs(), email: await getEmailPrefs() }),
  head: () => ({ meta: [{ title: "Notificaciones · configuración" }] }),
  component: Notifications,
});

function Notifications() {
  const saved = Route.useLoaderData();
  const router = useRouter();
  const [form, setForm] = useState(saved.team);
  const [email, setEmail] = useState(saved.email);
  const dirty = JSON.stringify(form) !== JSON.stringify(saved.team) || JSON.stringify(email) !== JSON.stringify(saved.email);

  async function save() {
    const [, res] = await Promise.all([saveNotificationPrefs({ data: form }), saveEmailPrefs({ data: email })]);
    if (res.confirmSent) {
      toast.success("Revisa tu bandeja de entrada para confirmar los correos de novedades");
      // Off until the link is clicked, which is what the saved prefs say too.
      setEmail((e) => ({ ...e, changelog: false }));
    }
    await router.invalidate();
  }

  return (
    <>
      <PageHead title="Notificaciones" sub="Lo que llega a tu bandeja de entrada en este espacio de trabajo." />
      <SectionHead title="Envíame un correo cuando" />
      <Row label="Alguien publica" help="Una publicación nueva llega a Pendiente.">
        <Toggle on={form.notifyNewPost} onChange={(v) => setForm({ ...form, notifyNewPost: v })} label="Publicación nueva" />
      </Row>
      <Row label="Alguien comenta" help="Un comentario público en cualquier publicación.">
        <Toggle on={form.notifyComment} onChange={(v) => setForm({ ...form, notifyComment: v })} label="Comentario nuevo" />
      </Row>
      <Row label="Cambia un estado" help="Otro administrador mueve una publicación.">
        <Toggle on={form.notifyStatus} onChange={(v) => setForm({ ...form, notifyStatus: v })} label="Cambio de estado" />
      </Row>
      <Row label="Una publicación que sigo se mueve" help="Las publicaciones que votaste, comentaste o escribiste cambian de estado.">
        <Toggle on={email.followedPosts} onChange={(v) => setEmail({ ...email, followedPosts: v })} label="Publicaciones que sigo" />
      </Row>
      <Row label="Se lanza algo" help="Cada entrada nueva de novedades.">
        <Toggle on={email.changelog} onChange={(v) => setEmail({ ...email, changelog: v })} label="Novedades" />
      </Row>
      {email.workspaceStatusEmails !== undefined && (
        <>
          <div className="pt-6">
            <SectionHead title="Correos a tus usuarios" />
          </div>
          <Row label="Actualizaciones de estado" help="Quienes votan, comentan y el autor se enteran cuando su publicación cambia de estado, con tu nota.">
            <Toggle on={email.workspaceStatusEmails} onChange={(v) => setEmail({ ...email, workspaceStatusEmails: v })} label="Correos de estado a usuarios" />
          </Row>
        </>
      )}
      <div className="flex items-center justify-end gap-3 border-t pt-4">
        <span className="text-xs text-faint">{dirty ? "Cambios sin guardar" : "Guardado"}</span>
        <LoadingButton onAction={save} disabled={!dirty} successLabel="Guardado" onError={(err) => toast.error(err instanceof Error ? err.message : "No se pudo guardar")}>
          Guardar
        </LoadingButton>
      </div>
    </>
  );
}
