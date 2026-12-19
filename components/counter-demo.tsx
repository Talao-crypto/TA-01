"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { DemoStatus } from "../lib/demo-orders";
import { useDemoOrders } from "./use-demo-orders";
import { DemoFrame, DemoReset, OrderItems, PickupPlace, StatusBadge, demoTime, orderPath } from "./demo-order-ui";

export function CounterDemo({ initialCode = "" }: { initialCode?: string }) {
  const store = useDemoOrders();
  const [input, setInput] = useState(initialCode);
  const [query, setQuery] = useState(initialCode.toUpperCase());
  const [filter, setFilter] = useState<DemoStatus | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(initialCode || null);
  const [reviewId, setReviewId] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const detail = useRef<HTMLElement>(null);
  useEffect(() => { if (selectedId) detail.current?.focus(); }, [selectedId]);
  const orders = [...store.data.orders].reverse();
  const visible = orders.filter((order) => (filter === "all" || filter === order.status) && (!query || order.id.includes(query)));
  const selected = orders.find((order) => order.id === selectedId);
  const review = orders.find((order) => order.id === reviewId);
  const filters = [{ id: "all", label: "Todos" }, { id: "awaiting_payment", label: "Aguardando" }, { id: "ready", label: "Disponíveis" }, { id: "collected", label: "Retirados" }] as const;

  return <DemoFrame counter>
    <section className="demo-page-intro counter-intro"><div><p className="eyebrow">FESTA DO CAMPUS · BALCÃO 01</p><h1>Área do balcão<br /><span>— demonstração</span></h1><p>Confira o pedido inteiro. Depois, simule a retirada.</p></div><span className="counter-open-label">Área aberta de teste<br /><strong>Sem entrega real</strong></span></section>
    <p className="counter-local-notice">Pedidos fictícios compartilhados entre abas deste navegador. Esta área não exige login e não deve ser usada em uma operação real.</p>
    {store.error && <div role="alert" className="demo-error">{store.error}</div>}
    <form className="counter-search" onSubmit={(event) => { event.preventDefault(); const next = input.trim().toUpperCase(); setQuery(next); setSelectedId(orders.find((order) => order.id === next)?.id ?? null); setResult(null); }}><label htmlFor="demo-order-search">Buscar pedido DEMO</label><div><input id="demo-order-search" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ex.: DEMO-1234ABCD" maxLength={30} autoComplete="off" spellCheck={false} /><button className="primary-button" type="submit">Buscar pedido</button></div></form>
    <div className="counter-filters" role="group" aria-label="Filtrar pedidos por estado">{filters.map((item) => <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => { setFilter(item.id); setSelectedId(null); setResult(null); }}><span>{item.label}</span><strong>{item.id === "all" ? orders.length : orders.filter((order) => order.status === item.id).length}</strong></button>)}</div>
    {result && <p className={result.ok ? "demo-operation-result" : "demo-error"} role={result.ok ? "status" : "alert"}>{result.message}</p>}
    {!store.ready ? <p role="status">Abrindo os pedidos de teste…</p> : store.error ? null : <div className="counter-grid">
      <section className="counter-list" aria-labelledby="counter-list-title"><div className="counter-list-heading"><h2 id="counter-list-title">Pedidos DEMO</h2><span>{visible.length} nesta lista</span></div>
        {visible.length === 0 ? <div className="demo-empty-state"><h3>{query ? "Pedido DEMO não encontrado" : orders.length ? "Nenhum pedido neste estado" : "O balcão está pronto para o teste."}</h3><p>{query ? "Confira o código e tente novamente. A busca considera somente os pedidos deste navegador." : "Crie um pedido no cardápio e confirme o pagamento simulado para testar a retirada."}</p>{query && <button className="demo-secondary-button" type="button" onClick={() => { setInput(""); setQuery(""); setFilter("all"); }}>Limpar busca</button>}</div> : <ul>{visible.map((order) => <li key={order.id}><button className={`counter-order-button ${selectedId === order.id ? "is-selected" : ""}`} type="button" aria-label={`Conferir ${order.id}`} aria-pressed={selectedId === order.id} onClick={() => { setSelectedId(order.id); setResult(null); }}><span className="counter-order-top"><strong>{order.id}</strong><small>{demoTime(order.createdAt)}</small></span><StatusBadge status={order.status} /><span className="counter-item-count">{order.items.reduce((sum, item) => sum + item.quantity, 0)} itens · conferir pedido inteiro <span aria-hidden="true">↗</span></span></button></li>)}</ul>}
      </section>
      <section ref={detail} tabIndex={-1} className="demo-card counter-detail" aria-labelledby="counter-detail-title"><p className="eyebrow">CONFERÊNCIA INTEGRAL</p><h2 id="counter-detail-title">{selected ? "Confira o pedido inteiro." : "Selecione um pedido"}</h2>{!selected ? <p>Abra um pedido da lista para ver todos os itens e a situação da demonstração.</p> : <>
        <code className="counter-selected-code">{selected.id}</code><StatusBadge status={selected.status} /><OrderItems order={selected} /><PickupPlace />
        {selected.status === "awaiting_payment" ? <><p className="counter-blocked-note">Retirada bloqueada: este pedido aguarda pagamento simulado.</p><button type="button" className="primary-button" disabled>Retirada simulada bloqueada</button></> : selected.status === "collected" ? <><p className="demo-operation-result">Este pedido já teve a retirada simulada concluída em {demoTime(selected.collectedAt!)}. Nenhuma nova retirada será registrada.</p><button type="button" className="primary-button" disabled>Retirada já simulada</button></> : <><p className="counter-ready-note">Confira todos os itens acima. A confirmação será integral para este pedido de teste. Nenhuma entrega real.</p><button type="button" className="primary-button" onClick={() => { setReviewId(selected.id); setChecked(false); setResult(null); dialog.current?.showModal(); }}>Revisar retirada integral</button></>}
        <Link className="demo-text-link" href={orderPath(selected.id)}>Ver tela do comprador</Link>
      </>}</section>
    </div>}
    <DemoReset onReset={store.reset} />
    <dialog className="simulation-dialog demo-confirm-dialog" ref={dialog} aria-labelledby="collect-title"><p className="eyebrow">BALCÃO 01 · SOMENTE DEMONSTRAÇÃO</p><h2 id="collect-title">Confirmar retirada integral?</h2>{review ? <><code className="counter-selected-code">{review.id}</code><OrderItems order={review} /><p>Uma única confirmação para todos os itens. Nenhum produto será entregue de verdade.</p>{review.status === "ready" ? <label className="demo-check-label"><input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} /><span>Conferi todos os itens e quantidades deste pedido.</span></label> : <p className="demo-error">{review.status === "collected" ? "A retirada deste pedido já foi simulada em outra tela. Consulte o resultado antes de repetir." : "Este pedido ainda aguarda pagamento simulado."}</p>}</> : <p className="demo-error">Este pedido não está mais na demonstração. Feche e consulte a lista.</p>}
      <div className="demo-dialog-actions"><button type="button" className="demo-secondary-button" onClick={() => dialog.current?.close()}>Voltar à conferência</button><button type="button" className="primary-button" disabled={!checked || review?.status !== "ready" || !!store.error} onClick={() => { if (!review || !checked) return; const response = store.transition(review.id, "collect"); setResult(response); if (response.ok) dialog.current?.close(); }}>Confirmar retirada simulada</button></div>
    </dialog>
  </DemoFrame>;
}
