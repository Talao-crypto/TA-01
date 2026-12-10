export function DemoControls({ paused, onPausedChange }: {
  paused: boolean;
  onPausedChange: (paused: boolean) => void;
}) {
  return <details className="demo-controls">
    <summary>Controles da demonstração<span className={`demo-state ${paused ? "demo-state-paused" : ""}`}>{paused ? "Pausada" : "Aberta"}</span></summary>
    <div className="demo-controls-body">
      <p>Controle local deste navegador, sem acesso administrativo. Ao recarregar a página, a pausa volta ao padrão aberto; o carrinho continua salvo quando o navegador permite.</p>
      <label className="pause-control"><input type="checkbox" checked={paused} onChange={(event) => onPausedChange(event.target.checked)} /><span>Pausar novos pedidos simulados</span></label>
      <p>A pausa bloqueia “Simular pedido” e mantém os itens. Você ainda pode ajustar seu carrinho. O suco de uva está indisponível para demonstrar esse estado.</p>
    </div>
  </details>;
}
