import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_QUANTITY, createDemoOrder, readStoredCart, setQuantity, summarizeCart } from "../../lib/cart";

test("adicionar, ajustar e remover preserva o carrinho anterior", () => {
  const original = { agua: 1 };
  const updated = setQuantity(original, "agua", 2);
  assert.deepEqual(original, { agua: 1 });
  assert.deepEqual(updated, { agua: 2 });
  assert.deepEqual(setQuantity(updated, "agua", 0), {});
});

test("limita quantidades e recusa valores fracionários ou não finitos", () => {
  assert.deepEqual(setQuantity({}, "agua", 99), { agua: MAX_QUANTITY });
  assert.deepEqual(setQuantity({ agua: 1 }, "agua", -1), {});
  for (const invalid of [0.5, NaN, Infinity, -Infinity]) {
    assert.deepEqual(setQuantity({ agua: 2 }, "agua", invalid), { agua: 2 });
  }
});

test("dados locais inválidos não impedem abrir o cardápio", () => {
  for (const raw of [null, "", "quebrado", "null", "[]", "12", '"texto"']) {
    assert.deepEqual(readStoredCart(raw), {});
  }
  assert.deepEqual(readStoredCart('{"agua":-1,"refrigerante":1.5,"cerveja":"2"}'), {});
});

test("restaura apenas IDs conhecidos e limita quantidade adulterada", () => {
  assert.deepEqual(readStoredCart('{"agua":2,"cerveja":999,"desconhecido":3,"totalCents":1}'), { agua: 2, cerveja: MAX_QUANTITY });
});

test("calcula itens e total em centavos e atualiza ao remover", () => {
  const cart = { agua: 2, refrigerante: 1, cerveja: 1 };
  const summary = summarizeCart(cart);
  assert.equal(summary.quantity, 4);
  assert.equal(summary.totalCents, 2700);
  assert.deepEqual(summary.items.map((item) => item.lineTotalCents), [1000, 700, 1000]);
  assert.equal(summarizeCart(setQuantity(cart, "refrigerante", 0)).totalCents, 2000);
  assert.deepEqual(summarizeCart({}), { items: [], quantity: 0, totalCents: 0 });
});

test("total usa catálogo fictício e mantém limites para todas as quantidades", () => {
  for (let quantity = 1; quantity <= MAX_QUANTITY; quantity++) {
    const summary = summarizeCart({ agua: quantity, refrigerante: quantity, cerveja: quantity });
    assert.equal(summary.totalCents, quantity * 2200);
    assert.equal(summary.quantity, quantity * 3);
  }
});

test("não adiciona ou restaura item indisponível, mantendo os disponíveis", () => {
  assert.deepEqual(setQuantity({ agua: 1 }, "suco", 1), { agua: 1 });
  assert.deepEqual(readStoredCart('{"agua":2,"suco":3}'), { agua: 2 });
  assert.equal(summarizeCart({ suco: 10, agua: 1 }).totalCents, 500);
  assert.equal(summarizeCart({ suco: 1 }).quantity, 0);
});

test("pausa bloqueia simulação sem mudar carrinho e permite retomar", () => {
  const cart = { agua: 2, refrigerante: 1 };
  assert.equal(createDemoOrder(cart, true), null);
  assert.deepEqual(cart, { agua: 2, refrigerante: 1 });
  assert.equal(createDemoOrder(cart, false)?.totalCents, 1700);
});

test("simulação nunca inclui indisponíveis de carrinho antigo ou adulterado", () => {
  assert.equal(createDemoOrder({ suco: 5 }, false), null);
  const order = createDemoOrder({ agua: 1, suco: 5 }, false);
  assert.equal(order?.totalCents, 500);
  assert.deepEqual(order?.items.map((item) => item.product.id), ["agua"]);
  assert.equal(createDemoOrder({}, false), null);
});
