import { products, type ProductId } from "./catalog";

export const MAX_QUANTITY = 10;
export const CART_STORAGE_KEY = "nopique:campus:demo-cart:v1";
export type Cart = Partial<Record<ProductId, number>>;

export function setQuantity(cart: Cart, productId: ProductId, quantity: number): Cart {
  if (!Number.isSafeInteger(quantity)) return cart;
  const product = products.find((item) => item.id === productId);
  if (!product || (!product.available && quantity > 0)) return cart;
  const next = { ...cart };
  const bounded = Math.min(MAX_QUANTITY, Math.max(0, quantity));
  if (bounded === 0) delete next[productId];
  else next[productId] = bounded;
  return next;
}

export function readStoredCart(raw: string | null): Cart {
  if (!raw) return {};
  try {
    const value: unknown = JSON.parse(raw);
    if (value === null || typeof value !== "object" || Array.isArray(value)) return {};
    let cart: Cart = {};
    for (const product of products) {
      if (!product.available) continue;
      const quantity: unknown = Object.prototype.hasOwnProperty.call(value, product.id)
        ? (value as Record<string, unknown>)[product.id] : undefined;
      if (typeof quantity === "number" && Number.isSafeInteger(quantity) && quantity > 0) {
        cart = setQuantity(cart, product.id, quantity);
      }
    }
    return cart;
  } catch {
    return {};
  }
}

export function summarizeCart(cart: Cart) {
  // Mesmo um carrinho adulterado só pode usar IDs, preços e quantidades do catálogo de demonstração.
  const safeCart = readStoredCart(JSON.stringify(cart));
  const items = products.flatMap((product) => {
    const quantity = safeCart[product.id] ?? 0;
    return quantity ? [{ product, quantity, lineTotalCents: quantity * product.priceCents }] : [];
  });
  return {
    items,
    quantity: items.reduce((sum, item) => sum + item.quantity, 0),
    totalCents: items.reduce((sum, item) => sum + item.lineTotalCents, 0),
  };
}

export type CartSummary = ReturnType<typeof summarizeCart>;

// Bloqueio local de demonstração. Não substitui autorização/validação no servidor.
export function createDemoOrder(cart: Cart, paused: boolean): CartSummary | null {
  if (paused) return null;
  const summary = summarizeCart(cart);
  return summary.quantity > 0 ? summary : null;
}
