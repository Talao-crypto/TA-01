import Link from "next/link";
import { staffEnvironment } from "../../../server/staff-runtime";
import { LoginForm } from "./login-form";
export const dynamic = "force-dynamic";
export default function StaffLogin() {
  let ready = true;
  try { staffEnvironment(); } catch { ready = false; }
  return <div className="staff-grid"><section className="staff-intro"><p className="staff-kicker">ACESSO DA EQUIPE</p><h1>Sua equipe.<br/><span>No mesmo pique.</span></h1><p>Entre com o acesso fornecido pelo responsável para conferir seu evento, balcão e função.</p><div className="staff-note"><strong>Ambiente de desenvolvimento</strong><p>O acesso é real. Pedidos, estoque e pagamentos ainda não estão conectados a esta área.</p></div><Link className="staff-text-link" href="/f/festa-do-campus">Só quer conhecer? Testar o cardápio DEMO ↗</Link></section><section className="staff-card" aria-labelledby="staff-login-title"><p className="staff-kicker">BEM-VINDO DE VOLTA</p><h2 id="staff-login-title">Entrar</h2>{ready ? <LoginForm/> : <p className="staff-error" role="alert">O acesso da equipe ainda precisa ser preparado neste servidor. O responsável pode seguir o guia de configuração do projeto e reiniciar com npm run dev.</p>}</section></div>;
}
