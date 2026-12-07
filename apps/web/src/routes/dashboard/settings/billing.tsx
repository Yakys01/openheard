import { Button } from "@openheard/ui/components/button";
import { CheckIcon } from "@phosphor-icons/react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { SectionHead } from "@/components/admin/panel";
import { getBilling, openPortal, startCheckout } from "@/functions/billing";
import { PLANS } from "@/lib/plans";
import { fullDate } from "@/lib/time";
import { PageHead } from "@/routes/dashboard/settings";
import { cn } from "@openheard/ui/lib/utils";

export const Route = createFileRoute("/dashboard/settings/billing")({
  validateSearch: (s: Record<string, unknown>) => ({ checkout: s.checkout === "success" ? ("success" as const) : undefined }),
  loader: () => getBilling(),
  head: () => ({ meta: [{ title: "Facturación · configuración" }] }),
  component: Billing,
});

function Billing() {
  const b = Route.useLoaderData();
  const search = Route.useSearch();
  const router = useRouter();
  const [interval, setBillingInterval] = useState<"month" | "year">("year");
  const [busy, setBusy] = useState(false);

  // Stripe redirects back before the webhook lands. Poll a few times so the page flips to Pro on its own.
  useEffect(() => {
    if (search.checkout !== "success" || b.plan === "pro") return;
    let tries = 0;
    const t = setInterval(() => {
      tries += 1;
      router.invalidate();
      if (tries >= 10) clearInterval(t);
    }, 1500);
    return () => clearInterval(t);
  }, [search.checkout, b.plan, router]);

  async function go(fn: () => Promise<{ url: string }>) {
    setBusy(true);
    try {
      const { url } = await fn();
      window.location.href = url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No funcionó");
      setBusy(false);
    }
  }

  const pro = b.plan === "pro";
  const price = interval === "month" ? PLANS.pro.monthly : PLANS.pro.yearly;

  return (
    <>
      <PageHead title="Facturación" sub="Los planes son por cuenta. Cada espacio de trabajo que posees cuenta para el límite." />

      <SectionHead title="Plan actual" />
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card px-4 py-3.5">
        <div className="flex flex-col gap-0.5">
          <div className="text-[15px] font-semibold">{b.plan === "free" ? "Gratis" : PLANS[b.plan].name}</div>
          <div className="text-[13px] text-muted-foreground">
            {b.owned} de {b.limit} espacios de trabajo usados
            {pro && b.renewsAt ? <span className="text-faint"> · renueva {fullDate(b.renewsAt)}</span> : null}
          </div>
        </div>
        {pro ? (
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => go(() => openPortal())}>
            Gestionar suscripción
          </Button>
        ) : b.hasCustomer ? (
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => go(() => openPortal())}>
            Historial de facturación
          </Button>
        ) : null}
      </div>

      {!pro ? (
        <>
          <SectionHead
            title="Pasa a Pro"
            right={
              <div className="flex gap-0.5 rounded-md bg-secondary p-0.5">
                {(["month", "year"] as const).map((i) => (
                  <button key={i} type="button" onClick={() => setBillingInterval(i)} className={cn("rounded-md px-2.5 py-1 text-xs", interval === i ? "bg-accent text-foreground" : "text-faint hover:text-muted-foreground")}>
                    {i === "month" ? "Mensual" : "Anual, ahorra 33%"}
                  </button>
                ))}
              </div>
            }
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Plan name="Gratis" price="$0" per="para siempre" current={b.plan === "free"} features={[`${PLANS.free.workspaces} espacios de trabajo`, "Publicaciones y votos ilimitados", "Hoja de ruta y novedades públicas", "API y servidor MCP"]} />
            <Plan
              name="Pro"
              price={`$${price}`}
              per={interval === "month" ? "al mes" : "al año"}
              highlight
              features={[`${PLANS.pro.workspaces} espacios de trabajo`, "Todo lo de Gratis", "Soporte prioritario"]}
              action={
                b.configured ? (
                  <Button size="sm" full disabled={busy} onClick={() => go(() => startCheckout({ data: { interval } }))}>
                    Mejorar
                  </Button>
                ) : (
                  <p className="text-center text-xs text-faint">Pro llega pronto.</p>
                )
              }
            />
          </div>
        </>
      ) : null}
    </>
  );
}

function Plan({ name, price, per, features, current, highlight, action }: { name: string; price: string; per: string; features: string[]; current?: boolean; highlight?: boolean; action?: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-4 rounded-lg border p-4", highlight ? "border-link/50 bg-link/[.04]" : "bg-card")}>
      <div className="flex items-baseline justify-between">
        <div className="text-[14px] font-semibold">{name}</div>
        {current ? <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">Actual</span> : null}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-[26px] font-semibold tracking-[-0.02em]">{price}</span>
        <span className="text-[12px] text-faint">{per}</span>
      </div>
      <ul className="flex flex-col gap-1.5 text-[13px] text-muted-foreground">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-2">
            <CheckIcon weight="bold" className="size-3 text-status-shipped" /> {f}
          </li>
        ))}
      </ul>
      {action ? <div className="mt-auto pt-1">{action}</div> : null}
    </div>
  );
}
