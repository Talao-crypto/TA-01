"use client";

import Link from "next/link";
import { ReservationsPanel } from "./reservations-panel";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { StaffContext } from "../../../server/staff-access";
import type { CatalogProduct, CatalogSnapshot, OperationMutation, OperationScope } from "../../../lib/operations-contract";

function scopeOf(context: StaffContext): OperationScope {
  return { organizationId: context.organizationId, eventId: context.eventId, counterId: context.counterId };
}
function money(cents: number) { return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100); }
function priceInput(cents: number) { return `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, "0")}`; }
function readPrice(value: FormDataEntryValue | null) {
  const match = /^(0|[1-9]\d{0,4})(?:[,.](\d{1,2}))?$/.exec(String(value ?? "").trim());
  if (!match) throw new Error("Informe o preço como 10,50, sem separador de milhar.");
  const cents = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  if (cents > 1000000) throw new Error("O preço máximo neste ambiente é R$ 10.000,00.");
  return cents;
}
function productFields(form: HTMLFormElement) {
  const data = new FormData(form);
  const stock = String(data.get("stockTotal") ?? "");
  if (!/^\d{1,7}$/.test(stock) || Number(stock) > 1000000) throw new Error("Informe um estoque inteiro de 0 a 1.000.000 unidades.");
  return { name: String(data.get("name") ?? "").trim(), description: String(data.get("description") ?? "").trim(), priceCents: readPrice(data.get("price")), stockTotal: Number(stock), isAvailable: data.get("isAvailable") === "on", alcoholic: data.get("alcoholic") === "on" };
}

export function OperationsPanel({ contexts }: { contexts: StaffContext[] }) {
  const [selected, setSelected] = useState(0);
  const [active, setActive] = useState(0);
  const [catalog, setCatalog] = useState<CatalogSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reloadNeeded, setReloadNeeded] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [createKey, setCreateKey] = useState(0);
  const savingRef = useRef(false);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const current = contexts[active];
  const editable = current?.role === "organizer";

  useEffect(() => {
    if (!current) { setLoading(false); return; }
    const controller = new AbortController();
    setLoading(true); setCatalog(null); setError(""); setNotice(""); setReloadNeeded(false);
    const query = new URLSearchParams(scopeOf(current));
    fetch(`/api/equipe/operacao?${query}`, { cache: "no-store", signal: controller.signal })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Não foi possível carregar a operação."); return data as CatalogSnapshot; })
      .then(data => { if (!controller.signal.aborted) setCatalog(data); })
      .catch(cause => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Falha de conexão. Tente novamente."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [current, refresh]);

  useEffect(() => {
    if (!notice && !error) return;
    // Após montar o resultado, mantém um destino de foco mesmo se o form salvo remontou.
    const frame = requestAnimationFrame(() => feedbackRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [notice, error]);

  async function mutate(payload: OperationMutation, success: string) {
    if (savingRef.current) return false;
    savingRef.current = true; setSaving(true); setError(""); setNotice(""); setReloadNeeded(false);
    try {
      const response = await fetch("/api/equipe/operacao", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(20000) });
      const data = await response.json();
      if (!response.ok) { if (response.status === 409) setReloadNeeded(true); throw new Error(data.error ?? "Não foi possível salvar. Seus campos foram mantidos."); }
      const confirmed = data as CatalogSnapshot;
      setCatalog(previous => {
        if (!previous) return confirmed;
        if (payload.action === "event") return { ...previous, event: confirmed.event };
        if (payload.action === "product") return { ...previous, products: previous.products.map(product => product.id === payload.productId ? confirmed.products.find(item => item.id === product.id) ?? product : product) };
        const existing = new Set(previous.products.map(product => product.id));
        return { ...previous, products: [...previous.products, ...confirmed.products.filter(product => !existing.has(product.id))] };
      });
      setNotice(success); return true;
    } catch (cause) {
      const message = cause instanceof Error && cause.name === "TimeoutError" ? "O servidor demorou a responder. O resultado é incerto: a alteração pode ter sido salva. Consulte os dados antes de repetir; não houve reenvio automático." : cause instanceof Error ? cause.message : "Falha de conexão.";
      setError(`${message} As alterações do formulário foram mantidas; confira antes de tentar novamente.`); return false;
    } finally { savingRef.current = false; setSaving(false); }
  }
  function eventSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!catalog || !current) return;
    const data = new FormData(event.currentTarget);
    void mutate({ scope: scopeOf(current), action: "event", version: catalog.event.version, name: String(data.get("eventName") ?? "").trim(), counterName: String(data.get("counterName") ?? "").trim(), counterLocation: String(data.get("counterLocation") ?? "").trim(), isOpen: data.get("isOpen") === "on" }, "Evento e balcão atualizados no servidor.");
  }
  async function productSubmit(event: FormEvent<HTMLFormElement>, product?: CatalogProduct) {
    event.preventDefault(); if (!current) return;
    try {
      const fields = productFields(event.currentTarget);
      const payload: OperationMutation = product ? { scope: scopeOf(current), action: "product", productId: product.id, version: product.version, ...fields } : { scope: scopeOf(current), action: "createProduct", ...fields };
      if (await mutate(payload, product ? "Produto atualizado no servidor." : "Novo produto criado no servidor.")) { if (!product) setCreateKey(value => value + 1); }
    } catch (cause) { setNotice(""); setError(cause instanceof Error ? cause.message : "Confira os campos do produto."); }
  }

  if (!current) return <section className="staff-card"><h1>Nenhum contexto disponível</h1><p>Peça ao responsável para conferir seu vínculo com o evento.</p></section>;
  const availableUnits = catalog?.products.reduce((sum, item) => sum + item.stockTotal - item.stockReserved - item.stockSold, 0) ?? 0;
  return <div className="operations-panel">
    <nav className="ops-nav" aria-label="Navegação da operação"><Link href="/equipe">← Minha equipe</Link><Link href="/piloto/festa-do-campus">Ver cardápio conectado ↗</Link></nav>
    <div className="ops-intro"><div><p className="staff-kicker">SEU EVENTO, NO SEU CONTROLE</p><h1>Central da operação</h1><p>Organize o cardápio, a disponibilidade e o balcão em um só lugar.</p></div><span className="ops-mode">Desenvolvimento<br /><strong>Sem cobrança real</strong></span></div>
    <section className="ops-context"><label htmlFor="ops-context">Evento e balcão autorizados</label><div><select id="ops-context" disabled={saving} value={selected} onChange={event => setSelected(Number(event.target.value))}>{contexts.map((context, index) => <option key={context.membershipId} value={index}>{context.event} · {context.counter} · {context.role === "organizer" ? "Organização" : "Consulta"}</option>)}</select><button type="button" className="staff-secondary" disabled={saving || loading} onClick={() => { setActive(selected); setRefresh(value => value + 1); }}>Abrir contexto</button></div><p>Abrir outro contexto substitui alterações que ainda não foram salvas.</p></section>
    <div className="ops-feedback" ref={feedbackRef} tabIndex={-1} aria-live="polite">{notice && <p className="ops-success" role="status">✓ {notice}</p>}{error && <div className="ops-error" role="alert"><p>{error}</p>{reloadNeeded && <p>Outra alteração foi salva primeiro. Recarregue os dados e revise seus campos; a edição anterior não foi sobrescrita.</p>}<button className="staff-secondary" type="button" disabled={saving} onClick={() => setRefresh(value => value + 1)}>Recarregar dados do servidor</button><small>A recarga substitui campos não salvos.</small></div>}</div>
    {loading ? <p className="ops-loading" role="status">Conferindo a operação no servidor…</p> : catalog && <>
      <section className="ops-metrics" aria-label="Resumo do catálogo"><div><span>Canal digital</span><strong>{catalog.event.isOpen ? "Aberto" : "Pausado"}</strong></div><div><span>Produtos disponíveis</span><strong>{catalog.products.filter(item => item.isAvailable).length} / {catalog.products.length}</strong></div><div><span>Unidades livres</span><strong>{availableUnits}</strong></div></section>
      {!editable && <p className="ops-readonly">Seu vínculo permite consultar este contexto. Somente o organizador pode alterar os dados.</p>}
      <section className="staff-card ops-event" aria-labelledby="ops-event-title"><div className="ops-section-heading"><div><p className="staff-kicker">01 · EVENTO E BALCÃO</p><h2 id="ops-event-title">A festa começa na organização.</h2></div><span className={`ops-state ${catalog.event.isOpen ? "is-open" : ""}`}>{catalog.event.isOpen ? "Aberto para novos pedidos" : "Novos pedidos pausados"}</span></div>
        {editable ? <form key={`event-${catalog.event.version}`} onSubmit={eventSubmit}><fieldset disabled={saving}><div className="ops-field-grid"><label>Nome do evento<input name="eventName" required maxLength={120} defaultValue={catalog.event.name} /></label><label>Nome do balcão<input name="counterName" required maxLength={120} defaultValue={catalog.event.counterName} /></label><label className="ops-wide">Localização do balcão<input name="counterLocation" maxLength={200} defaultValue={catalog.event.counterLocation} placeholder="Ex.: ao lado do palco" /></label></div><label className="ops-check"><input name="isOpen" type="checkbox" defaultChecked={catalog.event.isOpen} /><span><strong>Aceitar novos pedidos</strong><small>Desmarque para pausar novas compras. Os pedidos existentes são preservados.</small></span></label><button type="submit" className="staff-primary">{saving ? "Salvando…" : "Salvar evento e balcão"}</button></fieldset></form> : <dl className="ops-event-read"><div><dt>Evento</dt><dd>{catalog.event.name}</dd></div><div><dt>Balcão</dt><dd>{catalog.event.counterName} · {catalog.event.counterLocation}</dd></div></dl>}
      </section>
      <section className="ops-products" aria-labelledby="ops-products-title"><div className="ops-section-heading"><div><p className="staff-kicker">02 · CARDÁPIO</p><h2 id="ops-products-title">Cada bebida no lugar.</h2></div><span>{catalog.products.length} produtos</span></div><p className="ops-help">O estoque total inclui unidades livres, reservadas e já vendidas. Ele não pode ficar abaixo das unidades comprometidas.</p>
        <div className="ops-product-list">{catalog.products.map(product => <article className="staff-card ops-product" key={product.id}><div className="ops-product-heading"><div><h3>{product.name}</h3><span>{money(product.priceCents)} · {product.alcoholic ? "Alcoólica · 18+" : "Sem álcool"}</span></div><span className={`ops-state ${product.isAvailable ? "is-open" : ""}`}>{product.isAvailable ? "Disponível" : "Indisponível"}</span></div><div className="ops-stock"><span>Livres <strong>{product.stockTotal - product.stockReserved - product.stockSold}</strong></span><span>Reservadas <strong>{product.stockReserved}</strong></span><span>Vendidas <strong>{product.stockSold}</strong></span></div>{editable ? <details className="ops-edit"><summary>Editar {product.name}</summary><form key={`${product.id}-${product.version}`} onSubmit={event => void productSubmit(event, product)}><fieldset disabled={saving}><ProductFields product={product} /><button type="submit" className="staff-primary">Salvar {product.name}</button></fieldset></form></details> : <p className="ops-product-description">{product.description || "Sem descrição."}</p>}</article>)}</div>
        {editable && <details className="staff-card ops-create"><summary>＋ Adicionar produto ao cardápio</summary><form key={createKey} onSubmit={event => void productSubmit(event)}><fieldset disabled={saving}><ProductFields /><button type="submit" className="staff-primary">Criar produto</button></fieldset></form></details>}
      </section>
      {current && <ReservationsPanel scope={scopeOf(current)} />}
      <aside className="ops-limit"><strong>Catálogo conectado ao banco. Dinheiro real ainda não.</strong><p>As alterações são salvas no servidor. Pagamentos e entrega real dependem das próximas integrações. Use apenas dados fictícios neste ambiente.</p><Link href="/f/festa-do-campus">Abrir demonstração local separada ↗</Link></aside>
    </>}
  </div>;
}

function ProductFields({ product }: { product?: CatalogProduct }) {
  return <><div className="ops-field-grid"><label>Nome do produto<input name="name" required maxLength={120} defaultValue={product?.name ?? ""} /></label><label>Preço em reais<input name="price" required inputMode="decimal" autoComplete="off" maxLength={9} defaultValue={product ? priceInput(product.priceCents) : ""} placeholder="Ex.: 10,50" /><small>Sem separador de milhar.</small></label><label className="ops-wide">Descrição<textarea name="description" maxLength={300} rows={2} defaultValue={product?.description ?? ""} placeholder="Ex.: lata 350 ml · sem açúcar" /></label><label>Estoque total<input name="stockTotal" type="number" min={product ? product.stockReserved + product.stockSold : 0} max={1000000} step={1} required defaultValue={product?.stockTotal ?? 0} /><small>Inclui unidades reservadas e vendidas.</small></label></div><div className="ops-check-row"><label className="ops-check"><input name="isAvailable" type="checkbox" defaultChecked={product?.isAvailable ?? true} /><span>Disponível no cardápio</span></label><label className="ops-check"><input name="alcoholic" type="checkbox" defaultChecked={product?.alcoholic ?? false} /><span>Bebida alcoólica · 18+</span></label></div></>;
}
