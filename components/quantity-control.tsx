import { MAX_QUANTITY } from "../lib/cart";
import { useEffect, useId, useRef } from "react";

export function QuantityControl({ name, quantity, onChange, context = "cardápio" }: {
  name: string;
  quantity: number;
  onChange: (quantity: number) => void;
  context?: string;
}) {
  const previousQuantity = useRef(quantity);
  const valueRef = useRef<HTMLSpanElement>(null);
  const limitId = useId();
  const atLimit = quantity >= MAX_QUANTITY;

  useEffect(() => {
    // Só o valor já aplicado recebe feedback; montar/restaurar o controle não anima.
    if (previousQuantity.current === quantity) return;
    previousQuantity.current = quantity;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches || !valueRef.current?.animate) return;
    const animation = valueRef.current.animate([
      { backgroundColor: "#d9f970" },
      { backgroundColor: "transparent" },
    ], { duration: 160, easing: "ease-out" });
    const stopIfReduced = () => { if (preference.matches) animation.cancel(); };
    preference.addEventListener("change", stopIfReduced);
    return () => { animation.cancel(); preference.removeEventListener("change", stopIfReduced); };
  }, [quantity]);

  return <div className="quantity-control" data-at-limit={atLimit || undefined} role="group" aria-label={`Quantidade de ${name} no ${context}`} aria-describedby={atLimit ? limitId : undefined}>
    <button type="button" aria-label={`Diminuir ${name} no ${context}`} onClick={() => onChange(quantity - 1)}>−</button>
    <span className="quantity-readout"><span className="quantity-value" ref={valueRef} aria-label={`${quantity} unidades`}>{quantity}</span><small className="quantity-limit" aria-hidden="true">{atLimit ? "Limite" : "\u00a0"}</small></span>
    <button type="button" aria-label={`Aumentar ${name} no ${context}`} disabled={atLimit} onClick={() => onChange(quantity + 1)}>+</button>
    <span id={limitId} hidden>Limite de {MAX_QUANTITY} unidades por produto nesta demonstração.</span>
  </div>;
}
