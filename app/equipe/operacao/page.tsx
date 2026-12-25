import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CoreError } from "../../../server/database";
import { staffAccess } from "../../../server/staff-access";
import { staffAuth } from "../../../server/staff-auth";
import { staffPool } from "../../../server/staff-runtime";
import { OperationsPanel } from "./operations-panel";
import "./operations.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Operação do evento | NoPique" };

export default async function OperationsPage() {
  let access: Awaited<ReturnType<typeof staffAccess>>;
  try { access = await staffAccess(await staffPool(), await staffAuth(), new Headers(await headers())); }
  catch (error) {
    if (error instanceof CoreError && error.code === "UNAUTHENTICATED") redirect("/equipe/login");
    return <section className="staff-card"><h1>Operação indisponível</h1><p>Não foi possível conferir seu acesso agora. Tente entrar novamente ou fale com o responsável.</p><Link className="staff-text-link" href="/equipe">Voltar à equipe</Link></section>;
  }
  const contexts = access.contexts.filter(context => context.role === "organizer");
  if (!contexts.length) return <section className="staff-card"><p className="staff-kicker">CONSULTA DA EQUIPE</p><h1>Gestão reservada ao organizador</h1><p>Seu acesso continua disponível na área da equipe. Este painel de edição exige um vínculo de organizador com o evento e o balcão.</p><Link className="staff-text-link" href="/equipe">Voltar à equipe</Link></section>;
  return <OperationsPanel contexts={contexts} />;
}
