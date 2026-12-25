"use client";

import Link from "next/link";
import { useState } from "react";
import { formatMoney } from "../lib/catalog";
import { BuyerJourney } from "./buyer-journey";
import { useDemoOrders } from "./use-demo-orders";
import { BUYER_PATH, COUNTER_PATH, DemoFrame, DemoReset, MENU_PATH, OrderHistory, OrderItems, PickupPlace, StatusBadge, demoTime } from "./demo-order-ui";

export function BuyerDemoOrder({ code }: { code?: string }) {
  const store = useDemoOrders();
  const [result, setResult] = useState<{ orderId: string; ok: boolean; message: string } | null>(null);
  const id = code ?? store.data.currentOrderId;
  const order = store.data.orders.find((item) => item.id === id);

  return <DemoFrame>
    <section className="demo-page-intro buyer-page-intro"><div><p className="eyebrow">FESTA DO CAMPUS</p><h1>Acompanhe seu pedido</h1><p>Pagamento, retirada e histórico em um só lugar.</p></div>{store.data.orders.length > 0 && <a className="demo-text-link" href="#historico">Meus pedidos ({store.data.orders.length})</a>}</section>
    {!store.ready ? <p role="status">Abrindo seus pedidos de teste…</p> : store.error ? <div className="demo-error" role="alert">{store.error}</div> : !order ? <section className="demo-empty-state"><span aria-hidden="true">↗</span><h2>{code ? "Pedido DEMO não encontrado" : "Seu próximo pedido começa aqui."}</h2><p>{code ? "Este código não está nos pedidos deste navegador. Confira o código ou crie uma nova simulação." : "Monte seu pedido no cardápio e experimente o caminho até a retirada simulada."}</p><Link className="primary-button" href={MENU_PATH}>Abrir cardápio</Link>{code && <Link className="demo-text-link" href={BUYER_PATH}>Ver pedido atual</Link>}</section> : <>
      <BuyerJourney step={order.status === "awaiting_payment" ? 3 : 4} complete={order.status === "collected"} />
      <section className="order-identity buyer-order-identity" aria-labelledby="order-code-title"><div><p className="eyebrow" id="order-code-title">PEDIDO DEMO · SALVO NESTE NAVEGADOR</p><code data-testid="demo-order-code">{order.id}</code></div><StatusBadge status={order.status} /></section>
      <div className="buyer-order-grid buyer-flow-grid">
        <section className="demo-card order-next-action" aria-labelledby="next-action-title"><p className="eyebrow">{order.status === "awaiting_payment" ? "03 · PAGAMENTO DE TESTE" : "04 · RETIRADA"}</p><h2 id="next-action-title">{order.status === "awaiting_payment" ? "Só falta testar o pagamento" : order.status === "ready" ? "Próxima parada: Balcão 01" : "Tudo certo por aqui!"}</h2>
          {order.status === "awaiting_payment" ? <><p>Seu pedido foi criado, mas o pagamento ainda não foi simulado. Confira o resumo e use o botão para avançar.</p><div className="buyer-payment-total"><span>Total a simular</span><strong>{formatMoney(order.totalCents)}</strong></div><p className="buyer-payment-mode">Modo de teste · sem Pix ou cobrança real</p><button type="button" className="primary-button" onClick={() => setResult({ ...store.transition(order.id, "pay"), orderId: order.id })}>Confirmar pagamento simulado</button></> : order.status === "ready" ? <><p>Pagamento simulado confirmado em {demoTime(order.paidAt!)}. A próxima ação é conferir e retirar todos os itens no balcão de teste.</p><PickupPlace /><Link className="primary-button" href={`${COUNTER_PATH}?pedido=${order.id}`}>Ir ao balcão de demonstração</Link></> : <><p className="order-complete-icon" aria-hidden="true">✓</p><p>Retirada simulada concluída em <strong>{demoTime(order.collectedAt!)}</strong>. Nenhuma bebida foi entregue de verdade.</p><Link className="primary-button" href={MENU_PATH}>Montar novo pedido</Link></>}
          {result?.orderId === order.id && <p className={result.ok ? "demo-operation-result" : "demo-error"} role={result.ok ? "status" : "alert"}>{result.message}</p>}
          {order.status !== "collected" && <Link className="demo-text-link" href={MENU_PATH}>Montar novo pedido</Link>}
          <p className="order-local-note">O código DEMO é apenas para consulta local. Não comprova pagamento nem autoriza entrega real.</p>
        </section>
        <section className="demo-card buyer-order-summary" aria-labelledby="summary-order-title"><p className="eyebrow">ITENS CONFIRMADOS NA REVISÃO</p><h2 id="summary-order-title">Resumo do pedido</h2><p className="order-created-time">Criado em {demoTime(order.createdAt)}</p><OrderItems order={order} />{order.status !== "ready" && <PickupPlace />}</section>
      </div>
    </>}
    {store.ready && <OrderHistory orders={store.data.orders} currentId={order?.id} />}
    <nav className="demo-bottom-nav" aria-label="Continuar teste"><Link href={MENU_PATH}>Voltar ao cardápio</Link></nav>
    <DemoReset onReset={store.reset} />
  </DemoFrame>;
}
