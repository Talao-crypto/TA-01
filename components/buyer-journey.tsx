export function BuyerJourney({ step, complete = false }: { step: 1 | 2 | 3 | 4; complete?: boolean }) {
  return <ol className="buyer-journey" aria-label="Etapas da compra demonstrativa">
    {["Cardápio", "Revisão", "Pagamento", "Retirada"].map((label, index) => {
      const number = index + 1;
      const done = number < step || complete;
      return <li key={label} className={done ? "journey-done" : number === step ? "journey-current" : ""} aria-current={number === step && !complete ? "step" : undefined}>
        <span aria-hidden="true">{done ? "✓" : number}</span><strong>{label}</strong>
      </li>;
    })}
  </ol>;
}
