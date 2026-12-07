import { EnvelopeSimpleIcon, LockSimpleIcon, MagicWandIcon, UserIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { cn } from "@openheard/ui/lib/utils";

import { Button } from "@openheard/ui/components/button";
import { GoogleIcon } from "@/components/icons";
import { authClient } from "@/lib/auth-client";

// Better Auth returns its own English messages; the common ones are enough here.
const AUTH_ERROR_ES: Record<string, string> = {
  "Invalid email or password": "Correo o contraseña incorrectos",
  "Invalid email": "Correo inválido",
  "User already exists": "Ya existe una cuenta con este correo",
  "Password too short": "La contraseña es demasiado corta",
  "Email not verified": "Confirma tu correo primero",
  "Too many requests": "Demasiados intentos. Espera un momento.",
};

function Field({ icon, children, invalid }: { icon: React.ReactNode; children: React.ReactNode; invalid?: boolean }) {
  return (
    <label className={cn("flex h-10 items-center gap-2.5 rounded-lg border bg-card px-3 text-faint transition-colors focus-within:ring-1", invalid ? "animate-shake border-red-500/70 focus-within:border-red-500 focus-within:ring-red-500/40 motion-reduce:animate-none" : "border-input focus-within:border-ring/60 focus-within:ring-ring/40")}>
      {icon}
      {children}
    </label>
  );
}

export function AuthForm({
  wsName,
  hasGoogle,
  emailSignIn,
  callbackURL,
  onSuccess,
  showFirstAccountHint = false,
  onGoogleClick,
}: {
  wsName: string;
  hasGoogle: boolean;
  emailSignIn: boolean;
  callbackURL: string;
  onSuccess: () => void;
  showFirstAccountHint?: boolean;
  onGoogleClick?: () => void;
}) {
  const [mode, setMode] = useState<"in" | "up" | "magic">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [magicSent, setMagicSent] = useState(false);

  function onError(err: { error: { message?: string; statusText: string } }) {
    const message = err.error.message || err.error.statusText;
    setError(AUTH_ERROR_ES[message] ?? message);
    setBusy(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    if (mode === "in") await authClient.signIn.email({ email, password }, { onSuccess, onError });
    else if (mode === "up") await authClient.signUp.email({ name, email, password }, { onSuccess, onError });
  }

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    await authClient.signIn.magicLink(
      { email, callbackURL },
      {
        onSuccess: () => {
          setMagicSent(true);
          setBusy(false);
        },
        onError,
      },
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-1.5 text-center">
        <h1 className="text-[22px] font-semibold tracking-[-0.02em]">
          {mode === "up" ? "Crea tu cuenta" : `Inicia sesión en ${wsName}`}
        </h1>
        <p className="text-sm text-muted-foreground">Vota y comenta con tu cuenta.</p>
      </div>

      {hasGoogle ? (
        <>
          <Button
            variant="secondary"
            full
            size="lg"
            disabled={busy}
            className="font-semibold"
            onClick={() => {
              onGoogleClick?.();
              setBusy(true);
              authClient.signIn.social({ provider: "google", callbackURL });
            }}
          >
            <GoogleIcon className="mr-1.5 size-4" /> Continuar con Google
          </Button>
          <div className="flex w-full items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs text-faint">o</span>
            <span className="h-px flex-1 bg-border" />
          </div>
        </>
      ) : null}

      {mode === "magic" && emailSignIn ? (
        magicSent ? (
          <div className="flex w-full flex-col items-center gap-3 rounded-lg border bg-card px-5 py-6 text-center">
            <MagicWandIcon className="size-6 text-faint" />
            <p className="text-sm">Revisa tu correo para encontrar el enlace de inicio de sesión.</p>
            <button type="button" onClick={() => { setMagicSent(false); setMode("in"); }} className="text-xs text-faint hover:text-foreground">
              Volver a iniciar sesión con contraseña
            </button>
          </div>
        ) : (
          <form onSubmit={sendMagicLink} className="flex w-full flex-col gap-2.5">
            <Field icon={<EnvelopeSimpleIcon className="size-[15px]" />}>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={busy} autoComplete="email" placeholder="tu@empresa.com" className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-faint disabled:opacity-60" />
            </Field>
            {error ? <p role="alert" className="text-[13px] text-red-400">{error}</p> : null}
            <Button type="submit" full arrow size="lg" disabled={busy} className="mt-1">
              {busy ? "Enviando…" : "Envíame un enlace"}
            </Button>
            <button type="button" onClick={() => { setError(""); setMode("in"); }} className="self-center text-xs text-faint hover:text-foreground">
              Iniciar sesión con contraseña
            </button>
          </form>
        )
      ) : (
        <form onSubmit={submit} className="flex w-full flex-col gap-2.5">
          {mode === "up" ? (
            <Field icon={<UserIcon className="size-[15px]" />}>
              <input value={name} onChange={(e) => setName(e.target.value)} required disabled={busy} autoComplete="name" placeholder="Tu nombre" className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-faint disabled:opacity-60" />
            </Field>
          ) : null}
          <Field icon={<EnvelopeSimpleIcon className="size-[15px]" />} invalid={!!error}>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={busy} autoComplete="email" placeholder="tu@empresa.com" className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-faint disabled:opacity-60" />
          </Field>
          <Field icon={<LockSimpleIcon className="size-[15px]" />} invalid={!!error}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={busy}
              minLength={8}
              autoComplete={mode === "in" ? "current-password" : "new-password"}
              placeholder="Contraseña"
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-faint disabled:opacity-60"
            />
          </Field>
          {error ? <p role="alert" className="text-[13px] text-red-400">{error}</p> : null}
          <Button type="submit" full arrow size="lg" disabled={busy} className="mt-1">
            {busy ? (mode === "in" ? "Iniciando sesión…" : "Creando cuenta…") : mode === "in" ? "Iniciar sesión" : "Crear cuenta"}
          </Button>
          {emailSignIn ? (
            <div className="flex items-center justify-between">
              {mode === "in" ? (
                <Link to="/reset-password" className="text-xs text-faint hover:text-foreground">
                  ¿Olvidaste tu contraseña?
                </Link>
              ) : <span />}
              <button type="button" onClick={() => { setError(""); setMode("magic"); }} className="text-xs text-faint hover:text-foreground">
                Envíame un enlace
              </button>
            </div>
          ) : null}
        </form>
      )}

      <button
        type="button"
        onClick={() => { setError(""); setMode(mode === "up" ? "in" : "up"); }}
        className="text-xs text-faint hover:text-foreground"
      >
        {mode === "up" ? "Ya tengo una cuenta" : "Crear una cuenta"}
      </button>

      {showFirstAccountHint ? (
        <p className="text-center text-xs text-faint">Estás configurando esta instalación. Esta cuenta será la de administrador.</p>
      ) : null}
    </div>
  );
}
