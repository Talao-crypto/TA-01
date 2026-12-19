import { createDemoOrder, type Cart } from "./cart";

export const DEMO_ORDERS_KEY = "nopique:campus:demo-orders:v1";
export const DEMO_EVENT = "festa-do-campus";
export const MAX_DEMO_ORDERS = 50;
export type DemoStatus = "awaiting_payment" | "ready" | "collected";
export type DemoItem = { id: string; name: string; quantity: number; priceCents: number; lineTotalCents: number };
export type DemoOrder = {
  id: string;
  attemptId: string;
  event: typeof DEMO_EVENT;
  eventName: "Festa do Campus";
  counter: "Balcão 01";
  items: DemoItem[];
  totalCents: number;
  status: DemoStatus;
  createdAt: string;
  paidAt: string | null;
  collectedAt: string | null;
};
export type DemoOrders = { version: 1; orders: DemoOrder[]; currentOrderId: string | null };
export type DemoMutation = { ok: true; data: DemoOrders; order: DemoOrder; changed: boolean; message: string } | { ok: false; message: string };

export function emptyDemoOrders(): DemoOrders {
  return { version: 1, orders: [], currentOrderId: null };
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function text(value: unknown, max = 120): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}
function cents(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 50_000_000;
}
function date(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d\d-\d\dT/.test(value) && Number.isFinite(Date.parse(value));
}
function validOrder(value: unknown): value is DemoOrder {
  if (!record(value) || !text(value.id) || !/^DEMO-[A-F0-9]{8}$/.test(value.id) || !text(value.attemptId)) return false;
  if (value.event !== DEMO_EVENT || value.eventName !== "Festa do Campus" || value.counter !== "Balcão 01" || !date(value.createdAt)) return false;
  if (!Array.isArray(value.items) || value.items.length < 1 || value.items.length > 10 || !cents(value.totalCents)) return false;
  const ids = new Set<string>();
  let total = 0;
  for (const item of value.items) {
    if (!record(item) || !text(item.id, 60) || !text(item.name) || ids.has(item.id)) return false;
    if (typeof item.quantity !== "number" || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 10) return false;
    if (!cents(item.priceCents) || !cents(item.lineTotalCents) || item.lineTotalCents !== item.quantity * item.priceCents) return false;
    ids.add(item.id);
    total += item.lineTotalCents;
  }
  if (total !== value.totalCents) return false;
  if (value.status === "awaiting_payment") return value.paidAt === null && value.collectedAt === null;
  if (!date(value.paidAt) || Date.parse(value.paidAt) < Date.parse(value.createdAt)) return false;
  if (value.status === "ready") return value.collectedAt === null;
  return value.status === "collected" && date(value.collectedAt) && Date.parse(value.collectedAt) >= Date.parse(value.paidAt);
}

// Validação de formato para uma demonstração. Um usuário ainda pode editar o próprio navegador.
export function parseDemoOrders(raw: string | null): DemoOrders | null {
  if (raw === null) return emptyDemoOrders();
  try {
    const data: unknown = JSON.parse(raw);
    if (!record(data) || data.version !== 1 || !Array.isArray(data.orders) || data.orders.length > MAX_DEMO_ORDERS) return null;
    if (!data.orders.every(validOrder)) return null;
    const orders = data.orders as DemoOrder[];
    if (new Set(orders.map((order) => order.id)).size !== orders.length || new Set(orders.map((order) => order.attemptId)).size !== orders.length) return null;
    if (data.currentOrderId !== null && !orders.some((order) => order.id === data.currentOrderId)) return null;
    return { version: 1, orders, currentOrderId: data.currentOrderId as string | null };
  } catch { return null; }
}

export function addDemoOrder(data: DemoOrders, input: { cart: Cart; paused: boolean; attemptId: string; id: string; now: string }): DemoMutation {
  const previous = data.orders.find((order) => order.attemptId === input.attemptId);
  if (previous) return { ok: true, data, order: previous, changed: false, message: "Este pedido DEMO já foi criado. Abrindo o pedido existente." };
  if (!/^DEMO-[A-F0-9]{8}$/.test(input.id) || !text(input.attemptId) || !date(input.now)) return { ok: false, message: "Não foi possível identificar esta simulação. Tente novamente." };
  if (data.orders.some((order) => order.id === input.id)) return { ok: false, message: "Este código DEMO já existe. Reabra o cardápio para criar outro pedido." };
  if (input.paused) return { ok: false, message: "Novos pedidos simulados estão pausados. Seu carrinho foi mantido." };
  const summary = createDemoOrder(input.cart, false);
  if (!summary) return { ok: false, message: "Adicione pelo menos um produto disponível ao carrinho." };
  if (data.orders.length >= MAX_DEMO_ORDERS) return { ok: false, message: "Limite de 50 pedidos de teste atingido. Reinicie os pedidos DEMO para continuar." };
  const order: DemoOrder = {
    id: input.id, attemptId: input.attemptId, event: DEMO_EVENT, eventName: "Festa do Campus", counter: "Balcão 01",
    items: summary.items.map(({ product, quantity, lineTotalCents }) => ({ id: product.id, name: product.name, quantity, priceCents: product.priceCents, lineTotalCents })),
    totalCents: summary.totalCents, status: "awaiting_payment", createdAt: input.now, paidAt: null, collectedAt: null,
  };
  return { ok: true, changed: true, order, data: { version: 1, orders: [...data.orders, order], currentOrderId: order.id }, message: "Pedido DEMO salvo. Nenhuma cobrança foi feita." };
}

export function transitionDemoOrder(data: DemoOrders, id: string, action: "pay" | "collect", now: string): DemoMutation {
  const order = data.orders.find((item) => item.id === id);
  if (!order) return { ok: false, message: "Pedido DEMO não encontrado neste navegador." };
  if (order.status === "collected") return { ok: true, data, order, changed: false, message: "Este pedido já teve a retirada simulada concluída. Nenhuma nova retirada foi registrada." };
  if (action === "pay" && order.status === "ready") return { ok: true, data, order, changed: false, message: "O pagamento simulado já foi confirmado." };
  if (action === "collect" && order.status !== "ready") return { ok: false, message: "Retirada bloqueada: o pedido aguarda pagamento simulado." };
  const previousTime = order.paidAt ?? order.createdAt;
  if (!date(now) || Date.parse(now) < Date.parse(previousTime)) return { ok: false, message: "O horário local mudou. Confira o relógio e consulte o pedido antes de repetir." };
  const updated: DemoOrder = action === "pay" ? { ...order, status: "ready", paidAt: now } : { ...order, status: "collected", collectedAt: now };
  return { ok: true, changed: true, order: updated, data: { ...data, orders: data.orders.map((item) => item.id === id ? updated : item) }, message: action === "pay" ? "Pagamento simulado confirmado. Pedido disponível para retirada simulada." : "Retirada simulada concluída para todos os itens." };
}
