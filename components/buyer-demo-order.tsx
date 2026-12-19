"use client";

import Link from "next/link";
import { useState } from "react";
import { useDemoOrders } from "./use-demo-orders";
import { BUYER_PATH, COUNTER_PATH, DemoFrame, DemoReset, MENU_PATH, OrderHistory, OrderItems, PickupPlace, StatusBadge, demoTime } from "./demo-order-ui";

export function BuyerDemoOrder({ code }: { code?: string }) {
  const store = useDemoOrders();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const id = code ?? store.data.currentOrderId;
  const order = store.data.orders.find((item) => item.id === id);
  const step = order?.status === "collected" ? 2 : order?.status === "ready" ? 1 : 0;

  return <DemoFrame>
    <section className="demo-page-intro"><p className="eyebrow">FESTA DO CAMPUS · EXPERIÊNCIA DO COMPRADOR</p><h1>Seu pedido.<br /><span>No seu ritmo.</span></h1><p>Acompanhe cada etapa da demonstração, do cardápio ao balcão.</p></section>
    {!store.ready ? <p role="status">Abrindo seus pedidos de teste…</p> : store.error ? <div className="demo-error" role="alert">{store.error}</div> : !order ? <section className="demo-empty-state"><span aria-hidden="true">↗</span><h2>{code ? "Pedido DEMO não encontrado" : "Seu próximo pedido começa aqui."}</h2><p>{code ? "Este código não está nos pedidos deste navegador. Confira o código ou crie uma nova simulação." : "Monte seu pedido no cardápio e experimente o caminho até a retirada simulada."}</p><Link className="primary-button" href={MENU_PATH}>Abrir cardápio</Link>{code && <Link className="demo-text-link" href={BUYER_PATH}>Ver pedido atual</Link>}</section> : <>
      <section className="order-identity" aria-labelledby="order-code-title"><div><p className="eyebrow" id="order-code-title">SEU CÓDIGO DEMONSTRATIVO</p><code data-testid="demo-order-code">{order.id}</code><p>Serve apenas para consulta local. Não comprova pagamento nem autoriza entrega real.</p></div><StatusBadge status={order.status} /></section>
      <ol className="order-timeline" aria-label="Etapas do pedido">{["Pedido criado", "Pagamento simulado", "Retirada simulada"].map((label, index) => <li key={label} className={index <= step ? "step-active" : ""} aria-current={index === step ? "step" : undefined}><span aria-hidden="true">{index < step ? "✓" : `0${index + 1}`}</span><strong>{label}</strong></li>)}</ol>
      <div className="buyer-order-grid">
        <section className="demo-card" aria-labelledby="summary-order-title"><p className="eyebrow">DO JEITO QUE VOCÊ ESCOLHEU</p><h2 id="summary-order-title">Resumo do pedido</h2><p className="order-created-time">Criado na demonstração em {demoTime(order.createdAt)}</p><OrderItems order={order} /><PickupPlace /></section>
        <section className="demo-card order-next-action" aria-labelledby="next-action-title"><p className="eyebrow">PRÓXIMA ETAPA</p><h2 id="next-action-title">{order.status === "awaiting_payment" ? "Bora testar o pagamento?" : order.status === "ready" ? "Seu pedido está no pique." : "Demonstração completa!"}</h2>
          {order.status === "awaiting_payment" ? <><p>Use a ação de demonstração abaixo para avançar. Nenhum dinheiro será movimentado.</p><button type="button" className="primary-button" onClick={() => setResult(store.transition(order.id, "pay"))}>Confirmar pagamento simulado</button></> : order.status === "ready" ? <><p>Pagamento simulado confirmado em {demoTime(order.paidAt!)}. Agora experimente a conferência de todos os itens no Balcão 01.</p><Link className="primary-button" href={`${COUNTER_PATH}?pedido=${order.id}`}>Ir ao balcão de demonstração</Link></> : <><p className="order-complete-icon" aria-hidden="true">✓</p><p>Retirada simulada concluída em <strong>{demoTime(order.collectedAt!)}</strong>. Nenhuma bebida foi entregue de verdade.</p><Link className="primary-button" href={MENU_PATH}>Montar novo pedido</Link></>}
          {result && <p className={result.ok ? "demo-operation-result" : "demo-error"} role={result.ok ? "status" : "alert"}>{result.message}</p>}
          {order.status !== "collected" && <Link className="demo-text-link" href={MENU_PATH}>Montar novo pedido</Link>}
          <p className="order-local-note">O acompanhamento funciona entre abas deste mesmo navegador. É uma demonstração aberta com dados fictícios.</p>
        </section>
      </div>
    </>}
    {store.ready && <OrderHistory orders={store.data.orders} currentId={order?.id} />}
    <nav className="demo-bottom-nav" aria-label="Continuar teste"><Link href={MENU_PATH}>Voltar ao cardápio</Link><Link href={COUNTER_PATH}>Área do balcão — demonstração</Link></nav>
    <DemoReset onReset={store.reset} />
  </DemoFrame>;
}
