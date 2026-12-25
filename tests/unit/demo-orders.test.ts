import assert from "node:assert/strict";
import { test } from "node:test";
import { DEMO_ORDERS_KEY, addDemoOrder, emptyDemoOrders, parseDemoOrders, transitionDemoOrder } from "../../lib/demo-orders";
import { readDemoStorage, resetDemoStorage, saveDemoTransition, saveNewDemoOrder } from "../../lib/demo-order-storage";

const createdAt = "2026-12-10T20:00:00.000Z";
const paidAt = "2026-12-10T20:01:00.000Z";
const collectedAt = "2026-12-10T20:02:00.000Z";
const input = { cart: { agua: 2, refrigerante: 1 }, paused: false, attemptId: "tentativa-1", id: "DEMO-1234ABCD", now: createdAt };
function created() { const result = addDemoOrder(emptyDemoOrders(), input); assert.ok(result.ok); return result; }
function memoryStorage() {
  const map = new Map<string, string>();
  return { map, getItem: (key: string) => map.get(key) ?? null, setItem: (key: string, value: string) => { map.set(key, value); }, removeItem: (key: string) => { map.delete(key); } };
}

test("pedido guarda snapshot e não muda quando o carrinho é editado", () => {
  const cart = { agua: 2 };
  const result = addDemoOrder(emptyDemoOrders(), { ...input, cart });
  assert.ok(result.ok);
  cart.agua = 8;
  assert.equal(result.order.items[0].quantity, 2);
  assert.equal(result.order.totalCents, 1000);
  assert.equal(result.order.status, "awaiting_payment");
});
test("repetição da tentativa retorna o mesmo pedido sem duplicar", () => {
  const first = created();
  const repeated = addDemoOrder(first.data, { ...input, paused: true, id: "DEMO-11111111" });
  assert.ok(repeated.ok);
  assert.equal(repeated.changed, false);
  assert.equal(repeated.order.id, first.order.id);
  assert.equal(repeated.data.orders.length, 1);
});
test("nova compra explícita mantém o pedido anterior", () => {
  const first = created();
  const next = addDemoOrder(first.data, { ...input, attemptId: "tentativa-2", id: "DEMO-22222222" });
  assert.ok(next.ok);
  assert.equal(next.data.orders.length, 2);
  assert.deepEqual(next.data.orders[0], first.order);
});
test("pausa, carrinho vazio e indisponíveis não criam pedido", () => {
  for (const override of [{ paused: true }, { cart: {} }, { cart: { suco: 1 } }]) {
    assert.equal(addDemoOrder(emptyDemoOrders(), { ...input, ...override }).ok, false);
  }
});
test("pagamento simulado precede retirada integral e repetições mantêm horários", () => {
  const first = created();
  assert.equal(transitionDemoOrder(first.data, input.id, "collect", paidAt).ok, false);
  const paid = transitionDemoOrder(first.data, input.id, "pay", paidAt);
  assert.ok(paid.ok);
  const paidAgain = transitionDemoOrder(paid.data, input.id, "pay", collectedAt);
  assert.ok(paidAgain.ok);
  assert.equal(paidAgain.order.paidAt, paidAt);
  const collected = transitionDemoOrder(paid.data, input.id, "collect", collectedAt);
  assert.ok(collected.ok);
  assert.equal(collected.order.status, "collected");
  assert.equal(collected.order.items.length, 2);
  const repeated = transitionDemoOrder(collected.data, input.id, "collect", "2026-12-10T20:03:00.000Z");
  assert.ok(repeated.ok);
  assert.equal(repeated.changed, false);
  assert.equal(repeated.order.collectedAt, collectedAt);
  assert.equal(transitionDemoOrder(collected.data, input.id, "pay", collectedAt).ok, true);
});
test("pedido inexistente e horário regressivo são bloqueados", () => {
  assert.equal(transitionDemoOrder(created().data, "DEMO-00000000", "pay", paidAt).ok, false);
  assert.equal(transitionDemoOrder(created().data, input.id, "pay", "2026-12-09T20:00:00.000Z").ok, false);
});
test("persistência recupera snapshots, rejeita totais/estados/IDs inválidos", () => {
  const first = created();
  assert.deepEqual(parseDemoOrders(JSON.stringify(first.data)), first.data);
  for (const raw of ["", "quebrado", "[]", "null", '{"version":2}', JSON.stringify({ ...first.data, orders: [...first.data.orders, first.order] })]) assert.equal(parseDemoOrders(raw), null);
  for (const override of [{ totalCents: 1 }, { status: "ready" }, { collectedAt }, { event: "outro" }, { items: [{ ...first.order.items[0], quantity: 0 }] }]) {
    assert.equal(parseDemoOrders(JSON.stringify({ ...first.data, orders: [{ ...first.order, ...override }] })), null);
  }
});
test("falha ao salvar não altera armazenamento, nem o carrinho de origem", () => {
  const storage = memoryStorage();
  storage.setItem("outro-dado", "preservado");
  const cart = { agua: 2 };
  const result = saveNewDemoOrder({ ...storage, setItem() { throw new Error("Quota"); } }, { ...input, cart });
  assert.equal(result.ok, false);
  assert.deepEqual(cart, { agua: 2 });
  assert.equal(storage.getItem(DEMO_ORDERS_KEY), null);
  assert.equal(storage.getItem("outro-dado"), "preservado");
});
test("dados inválidos bloqueiam gravação até reinício explícito e seletivo", () => {
  const storage = memoryStorage();
  storage.setItem(DEMO_ORDERS_KEY, "inválido");
  storage.setItem("nopique:campus:demo-cart:v1", '{"agua":1}');
  assert.equal(saveNewDemoOrder(storage, input).ok, false);
  assert.equal(storage.getItem(DEMO_ORDERS_KEY), "inválido");
  assert.ok(resetDemoStorage(storage).ok);
  assert.equal(storage.getItem("nopique:campus:demo-cart:v1"), '{"agua":1}');
  assert.equal(saveNewDemoOrder(storage, input).ok, true);
});
test("ações leem a fonte atual compartilhada e preservam outros pedidos", () => {
  const storage = memoryStorage();
  assert.ok(saveNewDemoOrder(storage, input).ok);
  assert.ok(saveNewDemoOrder(storage, { ...input, attemptId: "outra", id: "DEMO-22222222" }).ok);
  assert.ok(saveDemoTransition(storage, input.id, "pay", paidAt).ok);
  const result = readDemoStorage(storage);
  assert.ok(result.ok);
  assert.equal(result.data.orders[0].status, "ready");
  assert.equal(result.data.orders[1].status, "awaiting_payment");
  assert.equal(readDemoStorage(null).ok, false);
});

test("falha na confirmação simulada preserva pendência e permite repetir sem criar outro pedido", () => {
  const storage = memoryStorage();
  assert.ok(saveNewDemoOrder(storage, input).ok);
  const before = storage.getItem(DEMO_ORDERS_KEY);
  const failure = saveDemoTransition({ ...storage, setItem() { throw new Error("Quota"); } }, input.id, "pay", paidAt);
  assert.equal(failure.ok, false);
  assert.match(failure.message, /atualizar o pedido/);
  assert.doesNotMatch(failure.message, /carrinho/);
  assert.equal(storage.getItem(DEMO_ORDERS_KEY), before);
  const retry = saveDemoTransition(storage, input.id, "pay", paidAt);
  assert.ok(retry.ok);
  assert.equal(retry.order.status, "ready");
  assert.equal(retry.data.orders.length, 1);
  assert.equal(retry.order.paidAt, paidAt);
});
