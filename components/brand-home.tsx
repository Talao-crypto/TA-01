"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowIcon, DrinkIllustration } from "./icons";

const demo = "/f/festa-do-campus";
const lightLogo = "/brand/nopique-contorno-preto-fundo-branco-v1.png";

const moments = [
  { label: "Escolher", title: "Seu pedido. Do seu jeito.", copy: "Produtos, quantidades e total visíveis antes de continuar. Sem instalar aplicativo ou criar conta para explorar.", badge: "01 / NO CELULAR", status: "Carrinho montado", detail: "2 × Água mineral", value: "R$ 10,00" },
  { label: "Acompanhar", title: "Tudo no mesmo lugar.", copy: "Acompanhe o pedido e veja em qual balcão retirar. Na demonstração, a confirmação de pagamento é simulada.", badge: "02 / SEU PEDIDO", status: "Pagamento simulado", detail: "Balcão 01 · ao lado do palco", value: "DEMO" },
  { label: "Retirar", title: "Conferiu. Entregou. Partiu.", copy: "O atendente confere o pedido completo antes de registrar a entrega simulada. A validação real ainda está em desenvolvimento.", badge: "03 / NO BALCÃO", status: "Retirada simulada", detail: "Pedido inteiro, uma conferência", value: "✓" },
];
const scenarios = [
  { name: "Atléticas", title: "Da resenha ao evento da atlética.", copy: "Um caminho de compra fácil de explicar, com o nome da festa e o ponto de retirada em destaque.", tags: ["Cardápio curto", "Balcão dedicado", "Identidade da festa"] },
  { name: "Repúblicas", title: "A casa é sua. A experiência também.", copy: "Começar pequeno ajuda a entender a operação: poucos produtos, um balcão e uma equipe alinhada.", tags: ["Operação enxuta", "Bebidas prontas", "Equipe alinhada"] },
  { name: "Produtores", title: "Detalhes que fazem parte do evento.", copy: "Explore uma experiência que conecta público, balcão e parceiros. O piloto começa pelo planejamento da operação.", tags: ["Parceiros em destaque", "Retirada integral", "Piloto planejado"] },
];

export function BrandHome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const [comparison, setComparison] = useState<"traditional" | "nopique">("nopique");
  const [contactCopied, setContactCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [moment, setMoment] = useState(0);
  const [scenario, setScenario] = useState(0);
  const [motionPaused, setMotionPaused] = useState(false);
  function moveScene(event: PointerEvent<HTMLDivElement>) {
    if (motionPaused || event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const scene = event.currentTarget;
    const bounds = scene.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    scene.style.setProperty("--scene-x", `${(0.5 - y) * 5}deg`);
    scene.style.setProperty("--scene-y", `${(x - 0.5) * 6}deg`);
    scene.style.setProperty("--spot-x", `${x * 100}%`);
    scene.style.setProperty("--spot-y", `${y * 100}%`);
    scene.dataset.pointer = "active";
  }
  function resetScene(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.setProperty("--scene-x", "0deg");
    event.currentTarget.style.setProperty("--scene-y", "0deg");
    delete event.currentTarget.dataset.pointer;
  }
  useEffect(() => {
    if (!menuOpen) return;
    function dismiss(event: KeyboardEvent) { if (event.key === "Escape") { setMenuOpen(false); menuToggle.current?.focus(); } }
    function outside(event: globalThis.PointerEvent) { if (event.target instanceof Node && !header.current?.contains(event.target)) setMenuOpen(false); }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", outside);
    return () => { document.removeEventListener("keydown", dismiss); document.removeEventListener("pointerdown", outside); };
  }, [menuOpen]);
  useEffect(() => {
    if (!contactCopied) return;
    const timer = window.setTimeout(() => setContactCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [contactCopied]);
  async function copyContact() {
    try { await navigator.clipboard.writeText("contato@nopique.example"); setContactCopied(true); setCopyError(false); }
    catch { setCopyError(true); }
  }
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
    }), { threshold: .1 });
    document.querySelectorAll(".brand-reveal").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return <div className="brand-home" id="topo" data-motion={motionPaused ? "paused" : "playing"}>
    <div className="brand-scroll-progress" aria-hidden="true" />
    <a className="skip-link" href="#proposta">Ir para o conteúdo</a>
    <header className="sales-header" ref={header} data-menu-open={menuOpen}>
      <div className="sales-header-inner">
        <Link href="/" className="sales-brand" aria-label="NoPique, página inicial"><span className="sales-brand-icon brand-logo-motion"><Image src={lightLogo} alt="NoPique" width={54} height={54} preload /></span><span className="sales-wordmark">NoPique<span>EVENTOS NO SEU RITMO</span></span></Link>
        <nav className="sales-desktop-nav" aria-label="Navegação principal"><a href="#beneficios">Por que NoPique?</a><a href="#como-funciona">Como funciona</a><a href="#operacao">Operação</a></nav>
        <div className="sales-header-actions"><Link href="/equipe/login" className="sales-team"><span aria-hidden="true">↗</span> Área da equipe</Link><a href="#contato" className="sales-header-cta">Quero no meu evento <ArrowIcon /></a></div>
        <Link href={demo} className="sales-mobile-demo">Ver demo ↗</Link><button ref={menuToggle} type="button" className="sales-menu-toggle" aria-expanded={menuOpen} aria-controls="sales-mobile-nav" aria-label={menuOpen ? "Fechar navegação" : "Abrir navegação"} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
      </div>
      <nav id="sales-mobile-nav" className="sales-mobile-nav" aria-label="Navegação móvel" hidden={!menuOpen} onClick={event => { if ((event.target as HTMLElement).closest("a")) setMenuOpen(false); }}><a href="#beneficios">Por que NoPique? <span>01</span></a><a href="#como-funciona">Como funciona <span>02</span></a><a href="#operacao">A operação <span>03</span></a><a href="#duvidas">Dúvidas <span>04</span></a><Link href={demo}>Testar cardápio <span>↗</span></Link><Link href="/equipe/login">Área da equipe <span>↗</span></Link><a className="mobile-plan" href="#contato">Quero no meu evento <span>↗</span></a></nav>
    </header>
    <main>
      <section className="brand-hero" id="proposta"><div className="hero-grid-texture" aria-hidden="true" /><span className="hero-orbit" aria-hidden="true" /><div className="brand-wrap brand-hero-grid">
        <div className="brand-hero-copy"><span className="brand-eyebrow"><span /> Sua próxima venda começa no celular</span>
          <div className="hero-edition" aria-hidden="true">FEITO PARA QUEM FAZ A FESTA <span>NO PIQUE ↗</span></div>
          <h1>O rolê<br />não espera.<br /><em>Entra no pique.</em></h1>
          <p>Seu público quer curtir. Seu bar precisa vender.<br />Estamos conectando pedido pelo celular e retirada no balcão para simplificar os dois lados da festa.</p>
          <div className="brand-hero-actions"><a href="#contato" className="brand-button lime">Quero planejar meu evento <ArrowIcon /></a><Link href={demo} className="brand-text-link">Experimentar demonstração ↗</Link></div>
          <div className="hero-pill-row"><span>100% navegador</span><span>Do público ao balcão</span><span>Feito para o rolê</span></div>
          <p className="brand-demo-note"><span /> Produto em desenvolvimento · demonstração sem cobrança</p>
        </div>
        <div className="brand-stage" aria-label="Prévia ilustrativa do cardápio NoPique" onPointerMove={moveScene} onPointerLeave={resetScene}>
          <span className="stage-ring" aria-hidden="true" /><span className="stage-spark" aria-hidden="true">✳</span>
          <div className="stage-ticket"><span>O pedido é seu.</span><strong>O momento<br />também.</strong><span className="ticket-stamp">NoPique ↗</span></div>
          <div className="brand-phone"><div className="phone-top"><span /><span>Prévia ilustrativa</span><span>↗</span></div><div className="phone-content">
            <Image src={lightLogo} alt="" width={54} height={54} /><span className="phone-demo">DEMONSTRAÇÃO</span><h2>Festa do Campus</h2><p>Balcão 01 · ao lado do palco</p>
            <div className="phone-event-banner">O que vai<br /><strong>no seu rolê?</strong><span>↗</span></div>
            <div className="phone-product"><div><DrinkIllustration kind="water" /></div><span>Água mineral<small>500 ml · sem gás</small><strong>R$ 5,00</strong></span><b>+</b></div>
            <div className="phone-product"><div><DrinkIllustration kind="soda" /></div><span>Refrigerante<small>Lata · 350 ml</small><strong>R$ 7,00</strong></span><b>+</b></div>
            <Link href={demo} className="phone-open">Abrir demonstração <span>↗</span></Link>
          </div></div>
          <span className="stage-sticker">PEDIU.<br />PEGOU.<br /><em>PARTIU.</em></span>
        </div>
      </div></section>
      <div className="ribbon-shell"><div className="brand-ribbon" aria-hidden="true"><div className="ribbon-track">{[0, 1].map((i) => <span className="ribbon-copy" key={i}>NO SEU CELULAR <b>✳</b> NO RITMO DO EVENTO <b>✳</b> SEM INSTALAR APP <b>✳</b> NO PIQUE <b>✳</b></span>)}</div></div><button type="button" className="motion-toggle" onClick={() => setMotionPaused(!motionPaused)} aria-pressed={motionPaused}>{motionPaused ? "Retomar efeitos" : "Pausar efeitos"}<span aria-hidden="true">{motionPaused ? "▷" : "Ⅱ"}</span></button></div>
      <section className="brand-audience brand-wrap"><span>DO CAMPUS<br /><strong>PARA O SEU EVENTO.</strong></span><p>Atléticas <i>✳</i> Repúblicas <i>✳</i> Festas universitárias <i>✳</i> Produtores independentes</p></section>
      <section className="sales-benefits brand-wrap brand-reveal" id="beneficios" aria-labelledby="benefits-title"><div className="sales-section-top"><span className="brand-eyebrow">MAIS FESTA. MENOS COMPLICAÇÃO.</span><span className="sales-side-note">Uma proposta para a sua operação ↗</span></div><div className="sales-heading-row"><h2 id="benefits-title">Menos atrito na compra.<br /><em>Mais espaço para vender.</em></h2><p>A tecnologia faz sentido quando simplifica o trabalho do bar e facilita a decisão de comprar. É esse o caminho que a NoPique está construindo.</p></div><div className="sales-benefit-grid">
        <article className="benefit-main"><span className="benefit-icon" aria-hidden="true">↗</span><span className="benefit-category">OPORTUNIDADE DE VENDA</span><h3>O próximo pedido pode vir<br />de qualquer canto da festa.</h3><p>Cardápio ao alcance do celular, com produtos e total claros. A proposta é reduzir a desistência na etapa de comprar e abrir espaço para mais pedidos.</p><div className="benefit-order" aria-hidden="true"><span>Água mineral <b>+ 1</b></span><span>Refrigerante <b>+ 1</b></span><strong>Mais facilidade para escolher. ↗</strong></div><small>Potencial a validar no piloto. Aumento de vendas não é garantido.</small></article>
        <article><span className="benefit-icon" aria-hidden="true">▤</span><span className="benefit-category">ESTRUTURA MAIS SIMPLES</span><h3>Menos dependência<br />de maquininhas.</h3><p>Com pagamento integrado pelo celular, o canal digital pode reduzir a necessidade de terminais extras dedicados a receber pedidos.</p><small>Integração de pagamento em desenvolvimento. Contingência será combinada com o evento.</small></article>
        <article><span className="benefit-icon" aria-hidden="true">≋</span><span className="benefit-category">MENOS PAPEL NO CAMINHO</span><h3>O pedido na tela.<br />A ficha física pode sair.</h3><p>Um registro digital pode substituir fichas de consumo e parte dos comprovantes impressos usados na operação.</p><small>Não substitui obrigações fiscais ou documentos exigidos do vendedor.</small></article>
        <article><span className="benefit-icon" aria-hidden="true">◎</span><span className="benefit-category">EQUIPE NO LUGAR CERTO</span><h3>Menos venda com<br />placa na mão.</h3><p>QR codes nos pontos do evento podem reduzir a dependência de vendedores circulando com placas e terminais. A equipe pode focar no atendimento e na entrega.</p><small>Equipe e necessidade de venda ambulante dependem do formato da festa.</small></article>
        <article><span className="benefit-icon" aria-hidden="true">✳</span><span className="benefit-category">A MARCA TAMBÉM PARTICIPA</span><h3>Sua festa e seus parceiros<br />em evidência.</h3><p>Uma experiência com identidade do evento e espaço para patrocinadores no cardápio. A prévia local do carrossel já pode ser experimentada.</p><small>Publicação e gestão por evento ainda serão integradas.</small></article>
      </div><div className="benefits-foot"><p>Esses são benefícios esperados do modelo completo. O produto está em desenvolvimento e o piloto vai medir o resultado na operação real.</p><a href="#contato">Vamos estudar seu evento <ArrowIcon /></a></div></section>
      <section className="sales-operation brand-reveal" id="operacao" aria-labelledby="operation-title"><div className="brand-wrap"><div className="sales-heading-row"><div><span className="brand-eyebrow">O QUE MUDA NA PRÁTICA</span><h2 id="operation-title">Da correria do caixa<br /><em>ao pedido no celular.</em></h2></div><p>Compare dois desenhos de operação. O canal digital precisa de um balcão preparado para que a fila não mude apenas de lugar.</p></div><div className="operation-switch" role="group" aria-label="Modelo de operação"><button type="button" aria-pressed={comparison === "traditional"} onClick={() => setComparison("traditional")}>Operação tradicional</button><button type="button" aria-pressed={comparison === "nopique"} onClick={() => setComparison("nopique")}>Com a proposta NoPique <span aria-hidden="true">↗</span></button></div><div className="operation-layout" data-model={comparison}><div className="operation-flow" aria-live="polite" key={comparison}><span className="operation-mode">{comparison === "nopique" ? "CANAL DIGITAL / MODELO PROPOSTO" : "EXEMPLO / CAIXA E FICHA FÍSICA"}</span>{(comparison === "nopique" ? ["Abre o cardápio pelo QR", "Escolhe e paga no celular", "Retira no balcão indicado"] : ["Encontra o caixa ou vendedor", "Paga e recebe a ficha", "Vai ao bar para trocar pela bebida"]).map((text,index) => <div className="operation-node" key={text}><span>0{index+1}</span><strong>{text}</strong><span aria-hidden="true">{index < 2 ? "↓" : "✓"}</span></div>)}<p>{comparison === "nopique" ? "Pagamento e retirada reais serão conectados após concluir e testar as integrações. Hoje o fluxo é demonstrativo." : "A operação atual pode variar: fila única, duas filas, cartão, Pix ou venda ambulante. O piloto parte do seu cenário real."}</p></div><div className="operation-explainer"><h3>O que queremos simplificar</h3><ul><li><span aria-hidden="true">01</span><div><strong>Comprar sem procurar o caixa</strong><p>O ponto de compra passa a ser o celular do público.</p></div></li><li><span aria-hidden="true">02</span><div><strong>Conferir sem depender de papel</strong><p>A proposta de retirada usa o status do sistema, com confirmação pela equipe.</p></div></li><li><span aria-hidden="true">03</span><div><strong>Organizar a entrega</strong><p>Balcão identificado, produtos definidos e equipe preparada para a demanda.</p></div></li></ul><a className="brand-text-link" href="#como-funciona">Veja a experiência do público ↗</a></div></div></div></section>
      <section className="brand-section brand-wrap brand-reveal" id="como-funciona"><div className="brand-section-heading"><span className="brand-eyebrow">01 / A experiência</span><h2>Simples de entender.<br /><em>Fácil de entrar no ritmo.</em></h2><p>O fluxo que estamos construindo conecta quem pede a quem entrega.</p></div>
        <div className="brand-steps">
          <article><span className="step-index">01 <ArrowIcon /></span><h3>Abriu. Escolheu.</h3><p>O QR code leva ao cardápio da festa. O público escolhe os produtos no próprio celular.</p><span className="step-status">Explore o cardápio na demo</span></article>
          <article><span className="step-index">02 <ArrowIcon /></span><h3>Pediu. Confirmou.</h3><p>O pagamento será confirmado pelo sistema. Nesta versão, você experimenta um pedido simulado.</p><span className="step-status future">Pagamento real em desenvolvimento</span></article>
          <article><span className="step-index">03 <ArrowIcon /></span><h3>Retirou. Curtiu.</h3><p>A proposta é apresentar uma autorização de uso único e retirar no balcão indicado.</p><span className="step-status future">Validação de retirada em desenvolvimento</span></article>
        </div>
      </section>
      <section className="experience-lab brand-reveal" aria-labelledby="lab-title"><div className="brand-wrap lab-grid">
        <div><span className="brand-eyebrow">DO PRIMEIRO TOQUE AO ÚLTIMO PASSO</span><h2 id="lab-title">O pedido muda de tela.<br /><em>Você continua no rolê.</em></h2><p className="lab-intro">Explore os três momentos da experiência.</p><div className="journey-buttons" role="group" aria-label="Etapas da experiência">{moments.map((item, index) => <button type="button" key={item.label} aria-pressed={moment === index} onClick={() => setMoment(index)}><span>0{index + 1}</span>{item.label}<span aria-hidden="true">↗</span></button>)}</div><div className="lab-description" aria-live="polite"><h3>{moments[moment].title}</h3><p>{moments[moment].copy}</p></div></div>
        <div className="lab-art"><span className="lab-orbit" aria-hidden="true" /><span className="lab-star" aria-hidden="true">✳</span><article className="live-ticket" key={moment}><div className="live-ticket-head"><span>NoPique ↗</span><small>PRÉVIA DO FLUXO</small></div><div className="live-ticket-body"><span className="brand-eyebrow">{moments[moment].badge}</span><span className="ticket-value">{moments[moment].value}</span><h3>{moments[moment].status}</h3><p>{moments[moment].detail}</p><div className="ticket-dots" aria-hidden="true">{moments.map((_, index) => <span key={index} className={index <= moment ? "filled" : ""} />)}</div></div><div className="live-ticket-foot"><span>FESTA DO CAMPUS</span><span>DEMONSTRAÇÃO</span></div></article><span className="lab-caption">ISSO É SÓ O COMEÇO. ↗</span></div>
      </div></section>
      <section className="sales-control brand-wrap brand-reveal" id="organizadores" aria-labelledby="control-title"><div className="sales-heading-row"><div><span className="brand-eyebrow">PÚBLICO, BAR E ORGANIZAÇÃO</span><h2 id="control-title">Cada lado da festa<br /><em>com um caminho claro.</em></h2></div><p>Uma compra simples para o público e acessos separados para quem opera. A experiência precisa funcionar para todos.</p></div><div className="sales-role-grid"><article><span className="role-number">01 / PÚBLICO</span><h3>Entrar no cardápio.<br />Escolher. Acompanhar.</h3><p>Sem instalar aplicativo ou criar conta para explorar. Produtos, quantidades, total e balcão no mesmo fluxo demonstrativo.</p><Link href={demo}>Conhecer o cardápio <ArrowIcon /></Link></article><article><span className="role-number">02 / EQUIPE</span><h3>Acesso individual.<br />Atuação no lugar certo.</h3><p>O login da equipe já verifica os vínculos de organização, evento, função e balcão. Os pedidos do DEMO ainda são separados.</p><Link href="/equipe/login">Área da equipe <ArrowIcon /></Link></article><article><span className="role-number">03 / ORGANIZAÇÃO</span><h3>Planejar o fluxo.<br />Acompanhar a evolução.</h3><p>Catálogo, estoque, pagamentos e fechamento fazem parte do desenho completo. O painel operacional ainda será integrado.</p><a href="#piloto">Entender o piloto <ArrowIcon /></a></article></div><div className="sales-trust"><div><span className="brand-eyebrow">CONFIANÇA COMEÇA COM CLAREZA</span><h3>Comprovante na tela não é<br />confirmação de pagamento.</h3><p>No sistema completo, o servidor deverá verificar o pagamento no provedor e a equipe confirmará a entrega. A regra interna de retirada única já foi testada em banco; a integração com o público e o QR de retirada seguem em desenvolvimento.</p></div><div className="sales-status-list"><div><span className="status-dot ready" /><strong>Experimente agora</strong><p>Cardápio, carrinho e pedido até retirada DEMO; prévia de anúncios.</p></div><div><span className="status-dot ready" /><strong>Acesso da equipe implementado</strong><p>Login, sessão e permissões de contexto no ambiente de desenvolvimento.</p></div><div><span className="status-dot building" /><strong>Próximas integrações</strong><p>Pedidos no servidor, estoque, Pix, QR de retirada e fechamento operacional.</p></div></div></div></section>
      <section className="campus-section brand-wrap brand-reveal" aria-labelledby="campus-title"><div className="campus-heading"><span className="brand-eyebrow">MESMA ENERGIA. SEU PRÓPRIO JEITO.</span><h2 id="campus-title">Cabe na sua festa.<br /><em>Combina com seu público.</em></h2></div><div className="campus-selector" role="group" aria-label="Perfil do evento">{scenarios.map((item, index) => <button key={item.name} type="button" aria-pressed={scenario === index} onClick={() => setScenario(index)}>{item.name} <span aria-hidden="true">↗</span></button>)}</div><div className="campus-poster"><div className="poster-art" aria-hidden="true"><span className="poster-top">NO PIQUE / CAMPUS EDITION</span><strong>É SOBRE<br />VIVER<br /><em>O ROLÊ.</em></strong><span className="poster-star">✳</span><span className="poster-bottom">SUA FESTA TEM ASSINATURA.</span></div><div className="campus-copy" aria-live="polite"><span className="brand-eyebrow">{scenarios[scenario].name} / NoPique</span><h3>{scenarios[scenario].title}</h3><p>{scenarios[scenario].copy}</p><ul>{scenarios[scenario].tags.map(tag => <li key={tag}>{tag}</li>)}</ul><a href="#contato" className="brand-text-link">Vamos pensar no seu evento <span aria-hidden="true">↗</span></a></div></div></section>
      <section className="sales-pilot brand-reveal" id="piloto"><div className="brand-wrap"><div className="sales-heading-row"><div><span className="brand-eyebrow">UM PLANO PARA SAIR DO PAPEL</span><h2>Seu evento merece<br /><em>uma estreia bem preparada.</em></h2></div><p>O primeiro piloto será limitado e acompanhado. Definimos a operação juntos antes de abrir qualquer venda real.</p></div><ol className="pilot-roadmap"><li><span>01</span><h3>Entender a festa</h3><p>Formato, produtos, fluxo atual e onde a espera acontece.</p></li><li><span>02</span><h3>Desenhar a operação</h3><p>Balcão, equipe, estoque dedicado, internet e contingência.</p></li><li><span>03</span><h3>Ensaiar antes de abrir</h3><p>Integrações concluídas, testes críticos e equipe treinada.</p></li><li><span>04</span><h3>Medir e decidir</h3><p>Tempo total até a bebida, incidentes, custos e resultado comercial.</p></li></ol><div className="pilot-commercial"><div><span className="brand-eyebrow">E QUANTO CUSTA?</span><h3>O formato da festa vem antes da proposta.</h3><p>Escopo, suporte e volume esperado precisam ser entendidos. Preço e tarifas ainda serão definidos; a demonstração não contrata nem cobra nenhum serviço.</p></div><a href="#contato" className="brand-button lime">Planejar um piloto <ArrowIcon /></a></div></div></section>
      <section className="brand-demo-band brand-wrap brand-reveal"><div><span className="brand-eyebrow">Menos explicação. Mais experiência.</span><h2>Experimenta.<br /><em>Depois a gente conversa.</em></h2><p>Monte um pedido na Festa do Campus e conheça o que já está funcionando no protótipo.</p><Link className="brand-button lime" href={demo}>Abrir Festa do Campus <ArrowIcon /></Link></div><Image src="/brand/nopique-contorno-grafite-v1.png" alt="Caveirinha NoPique com olhos de raio" width={300} height={300} /></section>
      <section className="brand-section brand-wrap brand-faq brand-reveal" id="duvidas"><div className="brand-section-heading"><span className="brand-eyebrow">SEM MISTÉRIO / ANTES DO ROLÊ</span><h2>Antes de<br /><em>entrar no pique.</em></h2></div><div className="brand-faq-list">
        <details><summary>Precisa baixar aplicativo?</summary><p>Não. O protótipo funciona no navegador do celular ou computador. Cada evento terá seu próprio endereço de cardápio.</p></details>
        <details><summary>Já posso pagar uma bebida de verdade?</summary><p>Ainda não. A versão atual é uma demonstração com produtos fictícios. Pagamentos, estoque e validação de retirada reais precisam ser implementados e testados antes de um piloto.</p></details>
        <details><summary>Posso colocar a identidade da minha festa?</summary><p>Essa é a proposta. O protótipo já mostra uma página de evento e permite testar anúncios com imagens locais; as alterações ainda não são publicadas nem salvas por evento.</p></details>
        <details><summary>A NoPique elimina maquininhas e papel?</summary><p>O canal digital pode reduzir terminais extras, fichas e impressões quando o pagamento estiver integrado. A necessidade de outros meios de pagamento, contingência e documentos fiscais será definida com o organizador.</p></details>
        <details><summary>Vai aumentar as vendas da minha festa?</summary><p>Facilitar a compra pode reduzir desistências e abrir oportunidades de venda. O resultado depende de público, preços, estoque, internet e capacidade do bar. Ainda não temos resultados de piloto ou percentuais comprovados da NoPique.</p></details>
        <details><summary>Para onde vai o dinheiro das bebidas?</summary><p>A proposta do piloto é usar um único operador recebedor, com conta própria no provedor escolhido. Esse fluxo e as tarifas precisam ser definidos antes de integrar o Pix. Hoje nenhuma cobrança real acontece na demonstração.</p></details>
        <details><summary>E se a internet cair ou o balcão lotar?</summary><p>O piloto terá ensaio de conectividade, limites de pedidos, pausa e um procedimento de atendimento combinado com a equipe. Não prometemos operação financeira offline nem ausência total de fila.</p></details>
        <details><summary>É para festa open bar?</summary><p>O foco inicial é evento com venda avulsa de bebidas prontas, como água, refrigerante e cerveja. Open bar exige outro desenho de operação.</p></details>
        <details><summary>Como começamos um evento piloto?</summary><p>Primeiro entendemos o bar, os produtos, a equipe, a conectividade e onde ocorre a espera. O piloto depende dessa preparação e da conclusão das funções necessárias à operação real.</p></details>
      </div></section>
      <section className="brand-contact brand-reveal" id="contato"><div className="brand-wrap"><span className="brand-eyebrow">Próximo rolê: o seu.</span><h2>Vamos colocar sua<br />festa <em>no pique?</em></h2><p>Conta pra gente o formato da festa, o fluxo do bar e o que você quer simplificar.<br />É daí que começa uma proposta que faz sentido.</p><a className="brand-button ink" href="mailto:contato@nopique.example">contato@nopique.example <ArrowIcon /></a><button type="button" className="sales-copy-contact" onClick={copyContact}>{contactCopied ? "E-mail de exemplo copiado ✓" : "Copiar e-mail de exemplo"}</button><span className="copy-feedback" role="status">{copyError ? "Não foi possível copiar. Selecione o endereço acima." : contactCopied ? "Endereço demonstrativo copiado. Ainda não há atendimento neste e-mail." : ""}</span><span className="contact-example">Contato de exemplo · endereço demonstrativo, ainda sem atendimento.</span></div></section>
    </main>
    <footer className="brand-footer brand-wrap"><Link href="/" aria-label="NoPique, início"><Image src={lightLogo} alt="NoPique" width={72} height={72} /></Link><p>O rolê acontece.<br /><strong>Você fica no pique.</strong></p><div><a href="#beneficios">Benefícios</a><a href="#operacao">Operação</a><a href="#piloto">Piloto</a><Link href="/equipe/login">Área da equipe</Link><Link href={demo}>Demonstração</Link><a href="#duvidas">Perguntas frequentes</a><a href="#topo">Voltar ao topo ↑</a></div><span>© 2026 NoPique · Projeto em desenvolvimento.</span></footer>
  </div>;
}
