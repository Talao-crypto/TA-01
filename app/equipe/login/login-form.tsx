"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
export function LoginForm() {
  const router = useRouter();
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [ready,setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  return <form className="staff-form" method="post" action="/api/equipe/auth/sign-in/email" onSubmit={async event => {
    event.preventDefault(); if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/equipe/auth/sign-in/email", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: data.get("email"), password: data.get("password"), callbackURL: "/equipe" }) });
      if (!response.ok) { setError(response.status === 429 ? "Muitas tentativas. Aguarde um minuto para tentar novamente." : "Não foi possível entrar. Confira os dados ou fale com o responsável."); return; }
      form.reset(); router.replace("/equipe"); router.refresh();
    } catch { setError("Não foi possível conectar. Tente novamente."); }
    finally { setBusy(false); }
  }}>
    <label htmlFor="staff-email">E-mail da equipe</label><input id="staff-email" name="email" type="email" autoComplete="username" maxLength={254} required disabled={busy}/>
    <label htmlFor="staff-password">Senha</label><input id="staff-password" name="password" type="password" autoComplete="current-password" minLength={12} maxLength={128} required disabled={busy}/>
    <div aria-live="polite" aria-atomic="true">{error && <p className="staff-error" role="alert" aria-label="Falha ao entrar">{error}</p>}</div>
    <button className="staff-primary" disabled={!ready || busy} type="submit">{busy ? "Entrando…" : "Entrar na área da equipe"}</button>
    <p className="staff-fine">Acesso criado pelo responsável. Para recuperar ou revogar, fale com ele. Não há cadastro público.</p>
  </form>;
}
