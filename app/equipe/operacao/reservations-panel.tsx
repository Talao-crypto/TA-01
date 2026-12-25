"use client";
import { useEffect, useState } from "react";
import type { OperationScope } from "../../../lib/operations-contract";
import type { OperationsReservations } from "../../../server/operations-reservations";
import "./reservations.css";

export function ReservationsPanel({ scope }: { scope: OperationScope }) {
  const [snapshot, setSnapshot] = useState<OperationsReservations | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const query = new URLSearchParams(scope).toString();
  useEffect(() => {
    const controller = new AbortController(); setSnapshot(null); setError(""); setLoading(true);
    fetch(`/api/equipe/reservas?${query}`, { cache: "no-store", signal: controller.signal })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Reservas indisponíveis."); return data as OperationsReservations; })
      .then(data => { if (!controller.signal.aborted) setSnapshot(data); })
      .catch(failure => { if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "Não foi possível consultar."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [query, revision]);
  const money = (cents: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
  return <section className="ops-reservations" aria-labelledby="ops-reservations-title"><div className="ops-reservations-heading"><div><p className="staff-kicker">PEDIDOS DO CANAL CONECTADO</p><h2 id="ops-reservations-title">Reservas de desenvolvimento</h2></div><button type="button" disabled={loading} onClick={() => setRevision(value => value + 1)}>{loading ? "Consultando…" : "Atualizar reservas"}</button></div><p>Últimas 50 reservas deste evento e balcão. Valores abaixo não são receita recebida. Não há pagamento ou retirada disponíveis nesta área.</p>{error && <p role="alert">{error}</p>}{snapshot && <><div className="ops-reservations-metrics"><span><strong>{snapshot.summary.reservedCount}</strong>Reservas no prazo</span><span><strong>{snapshot.summary.expiredCount}</strong>Reservas vencidas</span><span><strong>{money(snapshot.summary.reservedTotalCents)}</strong>Total reservado da lista</span></div>{snapshot.orders.length === 0 ? <p>Nenhuma reserva neste contexto ainda. Configure o estoque e abra o cardápio conectado para testar.</p> : <ul className="ops-reservations-list">{snapshot.orders.map(order => <li key={order.id}><div><code>{order.code}</code><strong>{order.status === "reserved" ? "Reserva no prazo" : "Vencida"}</strong></div><ul>{order.items.map((item, index) => <li key={index}>{item.quantity} × {item.name}<span>{money(item.lineTotalCents)}</span></li>)}</ul><p>Total previsto: <strong>{money(order.totalCents)}</strong> · Vencimento: {new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(order.expiresAt))}</p></li>)}</ul>}</>}</section>;
}
