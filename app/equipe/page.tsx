import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CoreError } from "../../server/database";
import { staffAccess } from "../../server/staff-access";
import { staffAuth } from "../../server/staff-auth";
import { staffPool } from "../../server/staff-runtime";
import { LogoutButton } from "./logout-button";
export const dynamic = "force-dynamic";
export default async function StaffHome() {
  let access: Awaited<ReturnType<typeof staffAccess>> | undefined;
  let unavailable = false;
  try { access = await staffAccess(await staffPool(), await staffAuth(), new Headers(await headers())); }
  catch (error) { if (error instanceof CoreError && error.code === "UNAUTHENTICATED") redirect("/equipe/login"); unavailable = true; }
  if (!access || unavailable) return <section className="staff-card"><p className="staff-kicker">ÁREA DA EQUIPE</p><h1>Acesso indisponível</h1><p>Seu acesso não está disponível neste momento. Fale com o responsável ou tente entrar novamente.</p><LogoutButton/><Link className="staff-text-link" href="/equipe/login">Voltar ao acesso</Link></section>;
  return <><div className="staff-welcome"><div><p className="staff-kicker">ÁREA RESTRITA · EQUIPE</p><h1>Olá, {access.user.name}.</h1><p>Estes são os vínculos liberados para você.</p></div><LogoutButton/></div><div className="staff-contexts">{access.contexts.map(context => <article className="staff-card" key={context.membershipId}><span className="staff-role">{context.role === "organizer" ? "Organização" : "Atendimento"}</span><h2>{context.event}</h2><dl><div><dt>Organização</dt><dd>{context.organization}</dd></div><div><dt>Local de atuação</dt><dd>{context.counter}</dd></div><div><dt>Permissão</dt><dd>{context.role === "organizer" ? "Organizador deste contexto" : "Atendente deste balcão"}</dd></div></dl>{context.role === "organizer" && <Link className="staff-text-link" href="/equipe/operacao">Gerenciar evento e cardápio ↗</Link>}</article>)}</div><aside className="staff-note"><strong>Sua equipe, com o contexto certo.</strong><p>Organizadores podem gerenciar evento, balcão e catálogo pelo painel da operação. Cobranças e entrega real continuam em preparação. O balcão DEMO permanece separado, com dados fictícios deste navegador.</p><Link className="staff-text-link" href="/balcao/festa-do-campus">Abrir balcão de demonstração ↗</Link></aside></>;
}
