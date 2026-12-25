"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatMoney } from "../lib/catalog";
import type { DemoOrder, DemoStatus } from "../lib/demo-orders";
import type { DemoRead } from "../lib/demo-order-storage";
import { ArrowIcon, PinIcon } from "./icons";

export const MENU_PATH = "/f/festa-do-campus";
export const BUYER_PATH = `${MENU_PATH}/pedido`;
export const COUNTER_PATH = "/balcao/festa-do-campus";
export function orderPath(id: string) { return `${BUYER_PATH}/${encodeURIComponent(id)}`; }
export function demoTime(value: string) { return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(value)); }
export const statusLabels: Record<DemoStatus, string> = { awaiting_payment: "Aguardando pagamento simulado", ready: "Disponível para retirada simulada", collected: "Retirada simulada concluída" };

export function DemoFrame({ children, counter = false }: { children: React.ReactNode; counter?: boolean }) {
  return <div className="order-demo">
    <a className="skip-link" href="#conteudo-demo">Ir para o conteúdo</a>
    <header className="site-header shell demo-route-header">
      <div className="header-brand"><Link href="/" aria-label="NoPique, início" className="wordmark logo-link brand-logo-motion"><Image src="/brand/nopique-contorno-preto-fundo-branco-v1.png" alt="NoPique" width={84} height={84} loading="eager" /></Link><span className="brand-signature">{counter ? "Balcão 01." : "Seu pedido."}<br /><strong>No ritmo da festa.</strong></span></div>
      <nav className="demo-route-nav" aria-label="Navegação da demonstração"><Link href={MENU_PATH}>Cardápio</Link><Link href="/">Voltar ao início</Link></nav>
    </header>
    <main className="shell" id="conteudo-demo">
      <div className="demo-route-notice"><span className="demo-pill"><span aria-hidden="true" />Demonstração — sem cobrança real</span><p>Dados fictícios deste navegador. Nenhuma entrega real.</p></div>
      {children}
    </main>
    <footer className="site-footer shell"><Link href="/" className="footer-brand" aria-label="NoPique, início"><Image src="/brand/nopique-contorno-preto-fundo-branco-v1.png" alt="NoPique" width={68} height={68} /></Link><p>Uma experiência para testar.<br /><strong>O rolê de verdade vem depois.</strong></p><span>Protótipo local · Festa do Campus</span></footer>
  </div>;
}

export function StatusBadge({ status }: { status: DemoStatus }) { return <span className={`order-status status-${status}`}>{statusLabels[status]}</span>; }
export function OrderItems({ order }: { order: DemoOrder }) {
  return <>
    <ul className="order-snapshot">{order.items.map((item) => <li key={item.id}><div><strong>{item.quantity} × {item.name}</strong><span>{formatMoney(item.priceCents)} por unidade</span></div><strong>{formatMoney(item.lineTotalCents)}</strong></li>)}</ul>
    <div className="order-snapshot-total"><span>Total demonstrativo</span><strong>{formatMoney(order.totalCents)}</strong></div>
  </>;
}
export function PickupPlace() { return <p className="order-pickup-place"><PinIcon /><span><strong>Balcão 01</strong>Ao lado do palco · retirada integral</span></p>; }

export function DemoReset({ onReset }: { onReset: () => DemoRead }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  return <section className="demo-reset-area" aria-label="Reinício da demonstração">
    <details><summary>Reiniciar pedidos da demonstração</summary><p>Apaga somente os pedidos DEMO deste navegador. Carrinho, anúncios e outros dados são preservados.</p><button type="button" className="demo-secondary-button" onClick={() => { setError(""); dialog.current?.showModal(); }}>Reiniciar pedidos DEMO</button></details>
    {notice && <p className="demo-operation-result" role="status">{notice}</p>}
    <dialog ref={dialog} className="simulation-dialog demo-confirm-dialog" aria-labelledby="reset-title">
      <p className="eyebrow">CONTROLE LOCAL</p><h2 id="reset-title">Apagar os pedidos de teste?</h2><p>Os pedidos DEMO serão removidos das abas deste navegador. Esta ação não afeta seu carrinho, anúncios ou dados de outros sites.</p>
      {error && <p role="alert" className="demo-error">{error}</p>}
      <div className="demo-dialog-actions"><button type="button" className="demo-secondary-button" onClick={() => dialog.current?.close()}>Cancelar</button><button type="button" className="primary-button" onClick={() => { const result = onReset(); if (!result.ok) { setError(result.message); return; } dialog.current?.close(); setNotice("Pedidos DEMO reiniciados. Seu carrinho foi preservado."); }}>Apagar pedidos DEMO</button></div>
    </dialog>
  </section>;
}

export function OrderHistory({ orders, currentId }: { orders: DemoOrder[]; currentId?: string }) {
  return orders.length > 0 ? <section className="order-history" id="historico" aria-labelledby="history-title"><h2 id="history-title">Meus pedidos</h2><p>{orders.length} {orders.length === 1 ? "pedido salvo" : "pedidos salvos"} neste navegador. Escolha um para acompanhar.</p><ul>{[...orders].reverse().map((order) => <li key={order.id}><Link href={orderPath(order.id)} aria-current={order.id === currentId ? "page" : undefined}><span><strong>{order.id}</strong><small>{demoTime(order.createdAt)}</small></span><StatusBadge status={order.status} /><ArrowIcon /></Link></li>)}</ul></section> : null;
}
