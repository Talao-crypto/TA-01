"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { products, formatMoney, type ProductId } from "../lib/catalog";
import { CART_STORAGE_KEY, MAX_QUANTITY, createDemoOrder, readStoredCart, setQuantity, summarizeCart, type Cart, type CartSummary } from "../lib/cart";
import { ArrowIcon, BagIcon, DrinkIllustration, PinIcon } from "./icons";
import { QuantityControl } from "./quantity-control";
import { DemoControls } from "./demo-controls";
import { EventCarousel } from "./event-carousel";
import { useDemoOrders } from "./use-demo-orders";
import { BUYER_PATH, COUNTER_PATH, orderPath } from "./demo-order-ui";
import { BuyerJourney } from "./buyer-journey";

export function EventMenu() {
  const [cart, setCart] = useState<Cart>({});
  const [ready, setReady] = useState(false);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [simulation, setSimulation] = useState<CartSummary | null>(null);
  const [paused, setPaused] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reviewHeadingRef = useRef<HTMLHeadingElement>(null);
  const attempt = useRef<{ attemptId: string; id: string } | null>(null);
  const submitting = useRef(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [category, setCategory] = useState<"all" | "soft" | "alcohol">("all");
  const [toolsContainer, setToolsContainer] = useState<HTMLDivElement | null>(null);
  const orders = useDemoOrders();
  const router = useRouter();
  const summary = summarizeCart(cart);
  const visibleProducts = products.filter(product => category === "all" || product.alcoholic === (category === "alcohol"));
  const currentOrder = orders.data.orders.find(order => order.id === orders.data.currentOrderId);

  useEffect(() => {
    try { setCart(readStoredCart(localStorage.getItem(CART_STORAGE_KEY))); }
    catch { setStorageUnavailable(true); }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart)); }
    catch { setStorageUnavailable(true); }
  }, [cart, ready]);

  useEffect(() => {
    if (!simulation) return;
    // O conteúdo precisa estar montado antes de abrir e posicionar o foco.
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const content = dialog?.querySelector<HTMLElement>(".review-dialog-content");
    if (content) content.scrollTop = 0;
    reviewHeadingRef.current?.focus({ preventScroll: true });
  }, [simulation]);

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>(".reveal");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    nodes.forEach((node) => { node.classList.add("reveal-ready"); observer.observe(node); });
    return () => { observer.disconnect(); nodes.forEach((node) => node.classList.remove("reveal-ready")); };
  }, []);

  function changeQuantity(id: ProductId, quantity: number) {
    const product = products.find((item) => item.id === id)!;
    if (!product.available && quantity > 0) return;
    setCart((current) => setQuantity(current, id, quantity));
    attempt.current = null;
    setAnnouncement(quantity <= 0 ? `${product.name} removido do pedido.` : `${product.name}: ${quantity} ${quantity === 1 ? "unidade" : "unidades"} no pedido.${quantity === MAX_QUANTITY ? ` Limite de ${MAX_QUANTITY} unidades por produto nesta demonstração.` : ""}`);
  }

  function simulateOrder() {
    const order = createDemoOrder(cart, paused);
    if (!order) return;
    setSimulation(order);
    setCreateError("");
  }

  function persistOrder() {
    if (submitting.current || !simulation || !orders.ready) return;
    submitting.current = true;
    setCreating(true);
    try {
      if (!attempt.current) attempt.current = { attemptId: crypto.randomUUID(), id: `DEMO-${crypto.randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase()}` };
      const snapshotCart = Object.fromEntries(simulation.items.map((item) => [item.product.id, item.quantity])) as Cart;
      const result = orders.create({ ...attempt.current, cart: snapshotCart, paused, now: new Date().toISOString() });
      if (!result.ok) { setCreateError(result.message); submitting.current = false; setCreating(false); return; }
      // O pedido já foi persistido e lido de volta. Somente agora liberamos o carrinho.
      setCart({});
      try { localStorage.setItem(CART_STORAGE_KEY, "{}"); } catch { setStorageUnavailable(true); }
      dialogRef.current?.close();
      router.push(orderPath(result.order.id));
    } catch {
      setCreateError("Não foi possível criar o pedido DEMO. Seu carrinho foi mantido. Tente novamente.");
      submitting.current = false;
      setCreating(false);
    }
  }

  return <div className="buyer-menu">
    <a className="skip-link" href="#cardapio">Ir para o cardápio</a>
    <header className="site-header shell">
      <div className="header-brand"><Link className="wordmark logo-link brand-logo-motion" href="/" aria-label="NoPique, início"><Image src="/brand/nopique-contorno-preto-fundo-branco-v1.png" alt="NoPique" width={84} height={84} /></Link><span className="brand-signature">Seu pedido.<br /><strong>No ritmo da festa.</strong></span></div>
      <div className="menu-header-actions"><Link href="/" className="back-home-link"><ArrowIcon />Voltar ao início</Link><span className="demo-pill"><span aria-hidden="true" />Demonstração — sem cobrança real</span></div>
    </header>
    <main id="inicio" className="shell">
      <nav className="buyer-menu-nav" aria-label="Navegação do comprador"><a href="#cardapio" aria-current="page">Cardápio</a><Link href={`${BUYER_PATH}#historico`}>Meus pedidos{orders.data.orders.length > 0 && <span>{orders.data.orders.length}</span>}</Link><a href="#pedido">Carrinho <span>{summary.quantity}</span></a></nav>
      <EventCarousel editorContainer={toolsContainer} />
      <BuyerJourney step={1} />
      {currentOrder && currentOrder.status !== "collected" && <div className="active-order-note"><div><strong>{currentOrder.status === "ready" ? "Você tem um pedido para retirar" : "Você tem um pedido aguardando pagamento simulado"}</strong><span>{currentOrder.id} · {formatMoney(currentOrder.totalCents)}</span></div><Link href={orderPath(currentOrder.id)}>Acompanhar pedido<ArrowIcon /></Link></div>}
      <div className="menu-layout">
        <section id="cardapio" className="menu-section" aria-labelledby="menu-title">
          <div className="section-heading"><div><p className="eyebrow">01 · ESCOLHA SUAS BEBIDAS</p><h2 id="menu-title">O que vai ser?</h2></div><span className="product-count">{visibleProducts.filter(product => product.available).length} disponíveis</span></div>
          <div className="menu-categories" role="group" aria-label="Categorias de bebidas">{([{ id: "all", label: "Todas" }, { id: "soft", label: "Sem álcool" }, { id: "alcohol", label: "Com álcool · 18+" }] as const).map(item => <button key={item.id} type="button" aria-pressed={category === item.id} onClick={() => setCategory(item.id)}>{item.label}</button>)}</div>
          <div className="product-grid">{visibleProducts.map((product, index) => <article className={`product-card reveal product-${product.kind} ${!product.available ? "product-unavailable" : ""}`} key={product.id} style={{ "--reveal-delay": `${index % 2 * 70}ms` } as CSSProperties}>
            <div className="product-visual"><span className="product-index">0{index + 1}</span><DrinkIllustration kind={product.kind} /><span className="product-tag">{product.alcoholic ? "18+ · alcoólica" : "Sem álcool"}</span></div>
            <div className="product-info"><p className="product-label">{product.label}</p><h3>{product.name}</h3><p className="product-detail">{product.detail}</p><p className="product-price">{formatMoney(product.priceCents)}</p>
              <div className="product-action">{!product.available ? <button className="add-button unavailable-button" type="button" disabled aria-label={`${product.name} indisponível`}>Indisponível</button> : (cart[product.id] ?? 0) > 0 ? <QuantityControl name={product.name} quantity={cart[product.id]!} onChange={(quantity) => changeQuantity(product.id, quantity)} /> : <button className="add-button" type="button" disabled={!ready} aria-label={`Adicionar ${product.name} ao carrinho`} onClick={() => changeQuantity(product.id, 1)}>Adicionar<span aria-hidden="true">+</span></button>}</div>
            </div>
          </article>)}</div>
          <p className="quantity-note">Até {MAX_QUANTITY} unidades por produto nesta demonstração. Valores e produtos fictícios.</p>
          <div className="pickup-note"><span className="note-number">01</span><div><h3>Um pedido, um balcão.</h3><p>Nesta festa fictícia, a retirada seria integral no Balcão 01, ao lado do palco. A demonstração não gera autorização de retirada.</p></div></div>
        </section>
        <aside className="cart-panel" id="pedido" aria-labelledby="cart-title" tabIndex={-1}>
          <div className="cart-heading"><h2 id="cart-title">Seu carrinho</h2><span key={summary.quantity} className="cart-count" aria-label={`${summary.quantity} itens no carrinho`}>{String(summary.quantity).padStart(2, "0")}</span></div>
          {summary.items.length === 0 ? <div className="empty-cart"><BagIcon width="40" height="40" /><h3>Seu rolê começa no cardápio.</h3><p>Escolha uma bebida e toque em adicionar para montar seu pedido.</p></div> : <>
            <p className="cart-location"><PinIcon />Balcão 01 · ao lado do palco</p>
            <ul className="cart-items">{summary.items.map(({ product, quantity, lineTotalCents }) => <li key={product.id}>
              <div className="cart-item-top"><h3>{product.name}</h3><strong>{formatMoney(lineTotalCents)}</strong></div>
              <p className="unit-price">{formatMoney(product.priceCents)} por unidade</p>
              <div className="cart-item-actions"><QuantityControl name={product.name} quantity={quantity} context="carrinho" onChange={(next) => changeQuantity(product.id, next)} /><button className="remove-button" type="button" aria-label={`Remover ${product.name} do carrinho`} onClick={() => changeQuantity(product.id, 0)}>Remover</button></div>
            </li>)}</ul>
            <div className="subtotal-row"><span>Subtotal · {summary.quantity} {summary.quantity === 1 ? "item" : "itens"}</span><span>{formatMoney(summary.totalCents)}</span></div>
          </>}
          <div className="cart-total"><span>Total demonstrativo</span><strong data-testid="cart-total">{formatMoney(summary.totalCents)}</strong></div>
          {paused && <p className="pause-message" role="status">Novos pedidos simulados estão pausados. Seu carrinho foi mantido. Retome nos controles da demonstração para simular.</p>}
          <button type="button" className="primary-button" disabled={!ready || !summary.quantity || paused} onClick={simulateOrder}>Revisar pedido<ArrowIcon /></button>
          <p className="simulation-note">Confira os itens antes de continuar.<br />Pagamento apenas simulado, sem cobrança.</p>
          {storageUnavailable && <p className="storage-note" role="status">O navegador não permitiu salvar o carrinho. Você pode continuar; ao sair, os itens podem ser perdidos.</p>}
        </aside>
      </div>
      <details className="menu-tools"><summary>Ferramentas da demonstração</summary><p>Controles para testar o protótipo. Eles não fazem parte da compra.</p><DemoControls paused={paused} onPausedChange={setPaused} /><div ref={setToolsContainer} /><Link className="demo-text-link" href={COUNTER_PATH}>Área do balcão — demonstração</Link></details>
    </main>
    <footer className="site-footer shell"><a href="#inicio" aria-label="NoPique, voltar ao início" className="footer-brand"><Image src="/brand/nopique-contorno-preto-fundo-branco-v1.png" alt="NoPique" width={68} height={68} /></a><p>O rolê acontece.<br /><strong>Você fica no pique.</strong></p><span>Protótipo local · dados fictícios</span></footer>
    {summary.quantity > 0 && <a className="mobile-cart-link" href="#pedido"><span><BagIcon />Ver carrinho · {summary.quantity} {summary.quantity === 1 ? "item" : "itens"}</span><strong>{formatMoney(summary.totalCents)}<ArrowIcon /></strong></a>}
    <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</p>
    <dialog className="simulation-dialog" ref={dialogRef} aria-labelledby="simulation-title" aria-describedby="simulation-description">
      {simulation && <>
        <div className="dialog-heading"><span className="eyebrow">DEMONSTRAÇÃO — SEM COBRANÇA REAL</span><button className="dialog-close" type="button" aria-label="Fechar resumo da simulação" onClick={() => dialogRef.current?.close()}>×</button></div>
        <div className="review-dialog-content">
        <BuyerJourney step={2} />
        <h2 id="simulation-title" ref={reviewHeadingRef} tabIndex={-1}>Confira seu pedido</h2>
        <p id="simulation-description">Revise os itens e o balcão. Na próxima tela você poderá testar o pagamento, sem movimentar dinheiro.</p>
        <div className="simulated-event"><strong>Festa do Campus</strong><span>Balcão 01 · ao lado do palco</span></div>
        <ul className="simulation-items">{simulation.items.map(({ product, quantity, lineTotalCents }) => <li key={product.id}><span>{quantity} × {product.name}</span><strong>{formatMoney(lineTotalCents)}</strong></li>)}</ul>
        <div className="cart-total"><span>Total fictício</span><strong>{formatMoney(simulation.totalCents)}</strong></div>
        <p className="no-pickup-note">Este resumo é fictício e não permite retirada no balcão.</p>
        <p className="order-local-note">Ao continuar, o pedido DEMO será salvo neste navegador. Nenhum produto será reservado.</p>
        </div>
        <div className="review-dialog-actions">
        {(createError || orders.error) && <p role="alert" className="demo-error">{createError || orders.error}</p>}
        {orders.error && <Link className="demo-text-link" href={BUYER_PATH}>Abrir pedidos para resolver</Link>}
        <button className="primary-button" type="button" disabled={creating || !orders.ready || paused || !!orders.error} onClick={persistOrder}>{creating ? "Abrindo pagamento de teste…" : "Continuar para pagamento simulado"}<ArrowIcon /></button>
        <button className="demo-secondary-button review-back-button" type="button" onClick={() => dialogRef.current?.close()}>Editar carrinho</button>
        </div>
      </>}
    </dialog>
  </div>;
}
