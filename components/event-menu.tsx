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

export function EventMenu() {
  const [cart, setCart] = useState<Cart>({});
  const [ready, setReady] = useState(false);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [simulation, setSimulation] = useState<CartSummary | null>(null);
  const [paused, setPaused] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const attempt = useRef<{ attemptId: string; id: string } | null>(null);
  const submitting = useRef(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const orders = useDemoOrders();
  const router = useRouter();
  const summary = summarizeCart(cart);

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
    setAnnouncement(quantity <= 0 ? `${product.name} removido do pedido.` : `${product.name}: ${quantity} ${quantity === 1 ? "unidade" : "unidades"} no pedido.`);
  }

  function simulateOrder() {
    const order = createDemoOrder(cart, paused);
    if (!order) return;
    setSimulation(order);
    setCreateError("");
    dialogRef.current?.showModal();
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
      try { localStorage.setItem(CART_STORAGE_KEY, "{}"); setCart({}); } catch { setStorageUnavailable(true); }
      dialogRef.current?.close();
      router.push(orderPath(result.order.id));
    } catch {
      setCreateError("Não foi possível criar o pedido DEMO. Seu carrinho foi mantido. Tente novamente.");
      submitting.current = false;
      setCreating(false);
    }
  }

  return <>
    <a className="skip-link" href="#cardapio">Ir para o cardápio</a>
    <header className="site-header shell">
      <div className="header-brand"><Link className="wordmark logo-link brand-logo-motion" href="/" aria-label="NoPique, início"><Image src="/brand/nopique-contorno-preto-fundo-branco-v1.png" alt="NoPique" width={84} height={84} /></Link><span className="brand-signature">Seu pedido.<br /><strong>No ritmo da festa.</strong></span></div>
      <div className="menu-header-actions"><Link href="/" className="back-home-link"><ArrowIcon />Voltar ao início</Link><span className="demo-pill"><span aria-hidden="true" />Demonstração — sem cobrança real</span></div>
    </header>
    <main id="inicio" className="shell">
      <EventCarousel />
      <DemoControls paused={paused} onPausedChange={setPaused} />
      <nav className="menu-demo-links" aria-label="Fluxo demonstrativo"><Link href={BUYER_PATH}>{orders.data.currentOrderId ? "Acompanhar meu pedido DEMO" : "Meus pedidos DEMO"}</Link><Link href={COUNTER_PATH}>Área do balcão — demonstração</Link></nav>
      <div className="menu-layout">
        <section id="cardapio" className="menu-section" aria-labelledby="menu-title">
          <div className="section-heading"><div><p className="eyebrow">ESCOLHA. PEÇA. APROVEITE.</p><h2 id="menu-title">O que vai ser?</h2></div><span className="product-count">{String(products.filter((product) => product.available).length).padStart(2, "0")} disponíveis</span></div>
          <div className="product-grid">{products.map((product, index) => <article className={`product-card reveal product-${product.kind} ${!product.available ? "product-unavailable" : ""}`} key={product.id} style={{ "--reveal-delay": `${index % 2 * 70}ms` } as CSSProperties}>
            <div className="product-visual"><span className="product-index">0{index + 1}</span><DrinkIllustration kind={product.kind} /><span className="product-tag">{product.alcoholic ? "18+ · alcoólica" : "Sem álcool"}</span></div>
            <div className="product-info"><p className="product-label">{product.label}</p><h3>{product.name}</h3><p className="product-detail">{product.detail}</p><p className="product-price">{formatMoney(product.priceCents)}</p>
              <div className="product-action">{!product.available ? <button className="add-button unavailable-button" type="button" disabled aria-label={`${product.name} indisponível`}>Indisponível</button> : (cart[product.id] ?? 0) > 0 ? <QuantityControl name={product.name} quantity={cart[product.id]!} onChange={(quantity) => changeQuantity(product.id, quantity)} /> : <button className="add-button" type="button" disabled={!ready} aria-label={`Adicionar ${product.name} ao pedido`} onClick={() => changeQuantity(product.id, 1)}>Adicionar<span aria-hidden="true">+</span></button>}</div>
            </div>
          </article>)}</div>
          <p className="quantity-note">Até {MAX_QUANTITY} unidades por produto nesta demonstração. Valores e produtos fictícios.</p>
          <div className="pickup-note"><span className="note-number">01</span><div><h3>Um pedido, um balcão.</h3><p>Nesta festa fictícia, a retirada seria integral no Balcão 01, ao lado do palco. A demonstração não gera autorização de retirada.</p></div></div>
        </section>
        <aside className="cart-panel" id="pedido" aria-labelledby="cart-title" tabIndex={-1}>
          <div className="cart-heading"><h2 id="cart-title">Seu pedido</h2><span key={summary.quantity} className="cart-count" aria-label={`${summary.quantity} itens no pedido`}>{String(summary.quantity).padStart(2, "0")}</span></div>
          {summary.items.length === 0 ? <div className="empty-cart"><BagIcon width="40" height="40" /><h3>Seu rolê começa no cardápio.</h3><p>Escolha uma bebida e toque em adicionar para montar seu pedido.</p></div> : <>
            <p className="cart-location"><PinIcon />Balcão 01 · ao lado do palco</p>
            <ul className="cart-items">{summary.items.map(({ product, quantity, lineTotalCents }) => <li key={product.id}>
              <div className="cart-item-top"><h3>{product.name}</h3><strong>{formatMoney(lineTotalCents)}</strong></div>
              <p className="unit-price">{formatMoney(product.priceCents)} por unidade</p>
              <div className="cart-item-actions"><QuantityControl name={product.name} quantity={quantity} context="resumo" onChange={(next) => changeQuantity(product.id, next)} /><button className="remove-button" type="button" aria-label={`Remover ${product.name} do pedido`} onClick={() => changeQuantity(product.id, 0)}>Remover</button></div>
            </li>)}</ul>
            <div className="subtotal-row"><span>Subtotal · {summary.quantity} {summary.quantity === 1 ? "item" : "itens"}</span><span>{formatMoney(summary.totalCents)}</span></div>
          </>}
          <div className="cart-total"><span>Total demonstrativo</span><strong data-testid="cart-total">{formatMoney(summary.totalCents)}</strong></div>
          {paused && <p className="pause-message" role="status">Novos pedidos simulados estão pausados. Seu carrinho foi mantido. Retome nos controles da demonstração para simular.</p>}
          <button type="button" className="primary-button" disabled={!ready || !summary.quantity || paused} onClick={simulateOrder}>Simular pedido<ArrowIcon /></button>
          <p className="simulation-note">Apenas uma demonstração.<br />Nenhuma cobrança ou reserva real.</p>
          {storageUnavailable && <p className="storage-note" role="status">O navegador não permitiu salvar o carrinho. Você pode continuar; ao sair, os itens podem ser perdidos.</p>}
        </aside>
      </div>
    </main>
    <footer className="site-footer shell"><a href="#inicio" aria-label="NoPique, voltar ao início" className="footer-brand"><Image src="/brand/nopique-contorno-preto-fundo-branco-v1.png" alt="NoPique" width={68} height={68} /></a><p>O rolê acontece.<br /><strong>Você fica no pique.</strong></p><span>Protótipo local · dados fictícios</span></footer>
    {summary.quantity > 0 && <a className="mobile-cart-link" href="#pedido"><span><BagIcon />Ver pedido · {summary.quantity} {summary.quantity === 1 ? "item" : "itens"}</span><strong>{formatMoney(summary.totalCents)}<ArrowIcon /></strong></a>}
    <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</p>
    <dialog className="simulation-dialog" ref={dialogRef} aria-labelledby="simulation-title" aria-describedby="simulation-description">
      {simulation && <>
        <div className="dialog-heading"><span className="eyebrow">DEMONSTRAÇÃO — SEM COBRANÇA REAL</span><button className="dialog-close" type="button" aria-label="Fechar resumo da simulação" onClick={() => dialogRef.current?.close()}>×</button></div>
        <span className="simulation-check" aria-hidden="true">✓</span>
        <h2 id="simulation-title">Deu pique no seu pedido!</h2>
        <p id="simulation-description">Simulação concluída. Nenhum pagamento foi feito e nenhum produto foi reservado.</p>
        <div className="simulated-event"><strong>Festa do Campus</strong><span>Balcão 01 · ao lado do palco</span></div>
        <ul className="simulation-items">{simulation.items.map(({ product, quantity, lineTotalCents }) => <li key={product.id}><span>{quantity} × {product.name}</span><strong>{formatMoney(lineTotalCents)}</strong></li>)}</ul>
        <div className="cart-total"><span>Total fictício</span><strong>{formatMoney(simulation.totalCents)}</strong></div>
        <p className="no-pickup-note">Este resumo é fictício e não permite retirada no balcão.</p>
        <p className="order-local-note">Crie um pedido DEMO para testar o pagamento simulado e a retirada. Ele ficará salvo somente neste navegador.</p>
        {(createError || orders.error) && <p role="alert" className="demo-error">{createError || orders.error}</p>}
        <button className="primary-button" type="button" disabled={creating || !orders.ready || paused} onClick={persistOrder}>{creating ? "Abrindo pedido DEMO…" : "Criar pedido DEMO"}<ArrowIcon /></button>
        <button className="demo-secondary-button review-back-button" type="button" onClick={() => dialogRef.current?.close()}>Voltar ao cardápio</button>
      </>}
    </dialog>
  </>;
}
