import Link from "next/link";
import Image from "next/image";
import "./staff.css";
export const metadata = { title: "Equipe | NoPique", description: "Acesso da equipe NoPique. Ambiente de desenvolvimento." };
export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return <div className="staff-shell"><a className="skip-link" href="#equipe-conteudo">Pular para o conteúdo</a><header className="staff-header"><Link className="brand-logo-motion" href="/" aria-label="NoPique — início"><Image src="/brand/nopique-contorno-preto-fundo-branco-v1.png" alt="NoPique" width={118} height={94} /></Link><Link href="/">Voltar ao início ↗</Link></header><main id="equipe-conteudo" className="staff-main">{children}</main><footer className="staff-footer">NoPique · Acesso da equipe. Compradores continuam sem cadastro.</footer></div>;
}
