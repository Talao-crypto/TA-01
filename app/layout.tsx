import type { Metadata } from "next";
import "./globals.css";
import "./visual-refresh.css";
import "./brand-home.css";
import "./order-demo.css";
import "./buyer-flow.css";

export const metadata: Metadata = {
  title: "NoPique · Seu pedido no ritmo da festa",
  description: "Conheça a proposta NoPique para pedidos em eventos e experimente o cardápio demonstrativo. Sem cobrança real.",
  robots: { index: false, follow: false },
  icons: { icon: "/brand/nopique-contorno-preto-fundo-branco-v1.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
