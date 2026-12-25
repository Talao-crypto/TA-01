"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CatalogSnapshot } from "../../lib/operations-contract";
import type { CheckoutOrder } from "../../lib/checkout-contract";
import { formatMoney } from "../../lib/catalog";

const CART_KEY = "nopique:connected:cart:v1";
const ATTEMPT_KEY = "nopique:connected:attempt:v1";
type Draft = Record<string, number>;
type RequestBody = { slug: string; creationKey: string; items: { productId: string; quantity: number; expectedUnitPriceCents: number; expectedVersion: number }[] };
async function readResponse<T>(response: Response): Promise<T> {
  const data = await response.json();
  if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "Não foi possível concluir. Atualize e tente novamente.");
  return data as T;
}

export function ConnectedBuyer() {
  const [catalog, setCatalog] = useState<CatalogSnapshot | null>(null);
  const [orders, setOrders] = useState<CheckoutOrder[]>([]);
  const [cart, setCart] = useState<Draft>({});
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [review, setReview] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const [now, setNow] = useState(Date.now());
  const attempt = useRef<RequestBody | null>(null);
  const submitting = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const refresh = useCallback(async (resetUnresolved = false) => {
    setLoading(true); setError("");
    try {
      // A consulta de pedidos libera reservas vencidas; leia o estoque depois dela.
      const history = await fetch("/api/operacao/pedidos?slug=festa-do-campus", { cache: "no-store", signal: AbortSignal.timeout(30000) }).then(r => readResponse<{ orders: CheckoutOrder[] }>(r));
      const nextCatalog = await fetch("/api/operacao/catalogo?slug=festa-do-campus", { cache: "no-store", signal: AbortSignal.timeout(30000) }).then(r => readResponse<CatalogSnapshot>(r));
      if (attempt.current && history.orders.some(order => order.creationKey === attempt.current!.creationKey)) {
        setCart({}); attempt.current = null;
        try { sessionStorage.removeItem(ATTEMPT_KEY); } catch { /* A consulta do servidor permanece disponível. */ }
        setNotice("Sua tentativa anterior já foi salva. O pedido existente foi recuperado sem duplicar a reserva.");
      } else if (resetUnresolved) {
        attempt.current = null;
        try { sessionStorage.removeItem(ATTEMPT_KEY); } catch { /* Sem efeito na autorização. */ }
      }
      setCatalog(nextCatalog); setOrders(history.orders); setNow(Date.now());
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Não foi possível carregar. Tente novamente."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? "{}");
      if (stored && typeof stored === "object" && !Array.isArray(stored)) {
        setCart(Object.fromEntries(Object.entries(stored).filter(([id, quantity]) => /^[a-f0-9-]{36}$/i.test(id) && Number.isInteger(quantity) && (quantity as number) > 0 && (quantity as number) <= 10)));
      }
    } catch { setStorageWarning(true); }
    try {
      const pending = JSON.parse(sessionStorage.getItem(ATTEMPT_KEY) ?? "null");
      if (pending?.slug === "festa-do-campus" && typeof pending.creationKey === "string" && Array.isArray(pending.items)) attempt.current = pending;
    } catch { /* Estado local de tentativa inválido não é enviado automaticamente. */ }
    setReady(true); void refresh();
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [refresh]);
  useEffect(() => {
    if (ready) { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { setStorageWarning(true); } }
  }, [cart, ready]);
  useEffect(() => {
    if (review) { dialog.current?.showModal(); title.current?.focus(); }
  }, [review]);

  const lines = Object.entries(cart).map(([id, quantity]) => ({ product: catalog?.products.find(p => p.id === id), id, quantity }));
  const total = lines.reduce((sum, line) => sum + (line.product?.priceCents ?? 0) * line.quantity, 0);
  const invalid = lines.some(({ product, quantity }) => !product || !product.isAvailable || product.stockTotal - product.stockReserved - product.stockSold < quantity);
  const available = (product: NonNullable<typeof catalog>["products"][number]) => product.isAvailable && product.stockTotal - product.stockReserved - product.stockSold > 0;
  function change(id: string, quantity: number) {
    if (saving) return;
    setCart(current => { const next = { ...current }; if (quantity <= 0) delete next[id]; else next[id] = Math.min(10, quantity); return next; });
    attempt.current = null; setNotice("");
    try { sessionStorage.removeItem(ATTEMPT_KEY); } catch { /* Sem dependência de armazenamento local para autorização. */ }
  }
  function closeReview() { dialog.current?.close(); setReview(false); }
  async function reserve() {
    if (submitting.current || !catalog || !lines.length || invalid || !catalog.event.isOpen) return;
    submitting.current = true; setSaving(true); setError("");
    try {
      attempt.current ??= { slug: "festa-do-campus", creationKey: crypto.randomUUID(), items: lines.map(({ product, quantity, id }) => ({ productId: id, quantity, expectedUnitPriceCents: product!.priceCents, expectedVersion: product!.version })) };
      try { sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt.current)); } catch { setStorageWarning(true); }
      const data = await fetch("/api/operacao/pedidos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(attempt.current), signal: AbortSignal.timeout(30000) }).then(r => readResponse<{ order: CheckoutOrder }>(r));
      setOrders(current => [data.order, ...current.filter(order => order.id !== data.order.id)]);
      setCart({}); attempt.current = null; closeReview();
      try { sessionStorage.removeItem(ATTEMPT_KEY); } catch { /* Pedido já confirmado pelo servidor. */ }
      setNotice("Pedido salvo no servidor. A reserva é temporária e não autoriza retirada. Nenhuma cobrança foi criada.");
      void refresh();
      document.getElementById("pilot-orders")?.scrollIntoView({ block: "start" });
    } catch (failure) { setError(failure instanceof TypeError || failure instanceof Error && failure.name === "TimeoutError" ? "A conexão falhou ou demorou. O pedido pode ter sido salvo. Seu carrinho foi mantido; atualize para consultar antes de repetir." : failure instanceof Error ? failure.message : "Não foi possível confirmar. Seu carrinho foi mantido."); }
    finally { submitting.current = false; setSaving(false); }
  }

  return <div className="pilot-buyer">
    <header className="pilot-header"><Link href="/" aria-label="NoPique, início"><Image src="/brand/nopique-contorno-preto-fundo-branco-v1.png" alt="NoPique" width={64} height={64} /></Link><nav aria-label="Navegação do cardápio conectado"><a href="#pilot-catalog">Cardápio</a><a href="#pilot-orders">Meus pedidos <span>{orders.length}</span></a><Link href="/equipe">Equipe</Link></nav></header>
    <main className="pilot-shell">
      <p className="pilot-environment">DESENVOLVIMENTO · BANCO LOCAL · SEM COBRANÇA REAL</p>
      <section className="pilot-intro"><div><p className="pilot-kicker">NO SEU RITMO</p><h1>{catalog?.event.name ?? "Cardápio conectado"}</h1><p>{catalog ? `${catalog.event.counterName} · ${catalog.event.counterLocation || "Local a definir pelo organizador"}` : "Carregando as informações do evento…"}</p></div><button className="pilot-secondary" type="button" disabled={loading || saving} onClick={() => void refresh()}> {loading ? "Atualizando…" : "Atualizar cardápio e pedidos"}</button></section>
      {error && !review && <p className="pilot-error" role="alert">{error}</p>}
      {notice && <p className="pilot-notice" role="status">{notice}</p>}
      {catalog && !catalog.event.isOpen && <p className="pilot-error" role="status">Novos pedidos estão pausados. Seu carrinho e os pedidos existentes foram preservados.</p>}
      <div className="pilot-layout">
        <section id="pilot-catalog" aria-labelledby="pilot-catalog-title"><p className="pilot-kicker">01 · ESCOLHA</p><h2 id="pilot-catalog-title">Bebidas do evento</h2><p className="pilot-muted">Produtos e valores configurados pelo organizador. O servidor confere o preço e o estoque ao reservar.</p>
          {!catalog && !loading && <p>Não foi possível abrir o catálogo. Use Atualizar para tentar novamente.</p>}
          {catalog?.products.length === 0 && <p>Nenhum produto cadastrado neste evento.</p>}
          <div className="pilot-products">{catalog?.products.map(product => <article className="pilot-product" key={product.id}>
            <div className={`pilot-drink ${product.alcoholic ? "pilot-alcohol" : ""}`} aria-hidden="true">{product.alcoholic ? "↗" : "✦"}</div><div><span className="pilot-tag">{product.alcoholic ? "Alcoólica · 18+" : "Sem álcool"}</span><h3>{product.name}</h3><p>{product.description || "Bebida do evento"}</p><strong>{formatMoney(product.priceCents)}</strong><small>{available(product) ? "Disponível para reserva" : "Indisponível no momento"}</small>
              <div className="pilot-quantity"><button type="button" aria-label={`Diminuir ${product.name}`} disabled={!cart[product.id] || saving} onClick={() => change(product.id, (cart[product.id] ?? 0) - 1)}>−</button><span aria-label={`${cart[product.id] ?? 0} unidades de ${product.name}`}>{cart[product.id] ?? 0}</span><button type="button" aria-label={`Adicionar ${product.name}`} disabled={!ready || !available(product) || !catalog.event.isOpen || (cart[product.id] ?? 0) >= Math.min(10, product.stockTotal - product.stockReserved - product.stockSold) || saving} onClick={() => change(product.id, (cart[product.id] ?? 0) + 1)}>+</button></div>
            </div></article>)}</div>
        </section>
        <aside className="pilot-cart" id="pilot-cart" aria-labelledby="pilot-cart-title"><p className="pilot-kicker">02 · CONFIRA</p><h2 id="pilot-cart-title">Seu carrinho</h2>{lines.length ? <ul>{lines.map(line => <li key={line.id}><div><strong>{line.quantity} × {line.product?.name ?? "Produto removido do catálogo"}</strong><span>{line.product ? formatMoney(line.product.priceCents * line.quantity) : "Indisponível"}</span></div><button type="button" disabled={saving} onClick={() => change(line.id, 0)}>Remover</button></li>)}</ul> : <p className="pilot-muted">Escolha as bebidas ao lado para começar.</p>}<div className="pilot-total"><span>Total</span><strong>{formatMoney(total)}</strong></div>
          {invalid && <p className="pilot-error">Um produto mudou ou não tem quantidade suficiente. Atualize o cardápio ou ajuste o carrinho antes de continuar.</p>}
          <button className="pilot-primary" type="button" disabled={!catalog || !catalog.event.isOpen || !lines.length || invalid || loading || saving} onClick={() => { setError(""); setReview(true); }}>Revisar reserva de teste →</button><p className="pilot-muted">Reserva temporária no banco. Pix ainda não integrado; não há pagamento ou autorização de retirada.</p>{storageWarning && <p role="status">Seu navegador não permitiu recuperar/salvar o carrinho. Evite fechar esta aba.</p>}
        </aside>
      </div>
      <section id="pilot-orders" className="pilot-orders" aria-labelledby="pilot-orders-title"><p className="pilot-kicker">03 · ACOMPANHE</p><h2 id="pilot-orders-title">Meus pedidos no servidor</h2><p className="pilot-muted">Vinculados a este navegador por cookie privado. Outro navegador não tem acesso. Apagar os cookies pode impedir a recuperação nesta etapa.</p>{orders.length === 0 && <p>Nenhum pedido neste navegador ainda.</p>}<div className="pilot-order-grid">{orders.map(order => {
        const expired = order.status === "expired" || Date.parse(order.expiresAt) <= now;
        const minutes = Math.max(0, Math.ceil((Date.parse(order.expiresAt) - now) / 60000));
        return <article className="pilot-order" key={order.id}><div className="pilot-order-top"><code>{order.code}</code><span>{expired ? "Reserva vencida" : "Aguardando integração de pagamento"}</span></div><ul>{order.items.map(item => <li key={item.productId}><span>{item.quantity} × {item.name}</span><strong>{formatMoney(item.lineTotalCents)}</strong></li>)}</ul><div className="pilot-total"><span>Total salvo</span><strong>{formatMoney(order.totalCents)}</strong></div><p>{expired ? "O prazo terminou. Atualize para consultar a liberação do estoque no servidor." : `Reserva válida por aproximadamente ${minutes} min. Nenhuma cobrança foi criada.`}</p><p className="pilot-muted">Não é comprovante de pagamento e não autoriza retirada.</p></article>;
      })}</div></section>
      <footer className="pilot-footer"><Link href="/f/festa-do-campus">Abrir DEMO anterior, separado do banco</Link><Link href="/">Voltar à NoPique</Link></footer>
    </main>
    {lines.length > 0 && <a href="#pilot-cart" className="pilot-mobile-cart">Ver carrinho <strong>{formatMoney(total)} →</strong></a>}
    <dialog ref={dialog} className="pilot-dialog" aria-labelledby="pilot-review-title" onCancel={() => setReview(false)}><h2 id="pilot-review-title" tabIndex={-1} ref={title}>Revisar reserva de teste</h2><p>O preço e o estoque serão validados novamente pelo servidor. A reserva dura 10 minutos e não gera cobrança.</p><ul>{lines.map(line => <li key={line.id}><span>{line.quantity} × {line.product?.name}</span><strong>{formatMoney((line.product?.priceCents ?? 0) * line.quantity)}</strong></li>)}</ul><div className="pilot-total"><span>Total previsto</span><strong>{formatMoney(total)}</strong></div>{error && <p className="pilot-error" role="alert">{error}</p>}<button className="pilot-primary" disabled={saving} type="button" onClick={() => void reserve()}>{saving ? "Salvando…" : "Criar reserva de teste no servidor"}</button><button className="pilot-secondary" disabled={saving} type="button" onClick={closeReview}>Editar carrinho</button>{error && <button className="pilot-secondary" disabled={saving} type="button" onClick={() => { closeReview(); void refresh(true); }}>Atualizar dados e revisar novamente</button>}</dialog>
  </div>;
}
