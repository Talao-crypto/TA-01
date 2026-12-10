import { MAX_QUANTITY } from "../lib/cart";

export function QuantityControl({ name, quantity, onChange, context = "cardápio" }: {
  name: string;
  quantity: number;
  onChange: (quantity: number) => void;
  context?: string;
}) {
  return <div className="quantity-control" role="group" aria-label={`Quantidade de ${name} no ${context}`}>
    <button type="button" aria-label={`Diminuir ${name} no ${context}`} onClick={() => onChange(quantity - 1)}>−</button>
    <span aria-label={`${quantity} unidades`}>{quantity}</span>
    <button type="button" aria-label={`Aumentar ${name} no ${context}`} disabled={quantity >= MAX_QUANTITY} onClick={() => onChange(quantity + 1)}>+</button>
  </div>;
}
