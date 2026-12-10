// Catálogo fictício. Uma venda real exigirá preços e validações no servidor.
export const products = [
  { id: "agua", name: "Água mineral", detail: "Sem gás · 500 ml", priceCents: 500, label: "Pra hidratar", kind: "water", alcoholic: false, available: true },
  { id: "refrigerante", name: "Refrigerante", detail: "Cola · lata 350 ml", priceCents: 700, label: "Clássico do rolê", kind: "soda", alcoholic: false, available: true },
  { id: "cerveja", name: "Cerveja", detail: "Pilsen · lata 350 ml", priceCents: 1000, label: "Só para maiores de 18 anos", kind: "beer", alcoholic: true, available: true },
  { id: "suco", name: "Suco de uva", detail: "Integral · lata 300 ml", priceCents: 800, label: "Fica para o próximo rolê", kind: "juice", alcoholic: false, available: false },
] as const;

export type Product = (typeof products)[number];
export type ProductId = Product["id"];

export function formatMoney(cents: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
}
