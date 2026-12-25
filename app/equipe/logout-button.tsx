"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function LogoutButton() {
  const [busy,setBusy] = useState(false), [error,setError] = useState("");
  const router = useRouter();
  return <div><button className="staff-secondary" disabled={busy} onClick={async () => {
    if (busy) return; setBusy(true); setError("");
    try { const response = await fetch("/api/equipe/auth/sign-out", { method: "POST",headers:{"content-type":"application/json"},body:"{}" }); if (!response.ok) throw new Error(); router.replace("/equipe/login"); router.refresh(); }
    catch { setError("Não foi possível sair. Tente novamente."); setBusy(false); }
  }}>{busy ? "Saindo…" : "Sair da equipe"}</button><p role="status" className="staff-error">{error}</p></div>;
}
