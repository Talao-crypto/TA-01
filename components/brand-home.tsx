"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { ArrowIcon, DrinkIllustration } from "./icons";

const demo = "/f/festa-do-campus";
const lightLogo = "/brand/nopique-contorno-preto-fundo-branco-v1.png";

export function BrandHome() {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
    }), { threshold: .1 });
    document.querySelectorAll(".brand-reveal").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return <div className="brand-home" id="topo">
    <a className="skip-link" href="#proposta">Ir para o conteúdo</a>
    <header className="brand-nav"><div className="brand-wrap brand-nav-inner">
      <Link href="/" className="brand-logo-motion" aria-label="NoPique, página inicial"><Image src={lightLogo} alt="NoPique" width={74} height={74} preload /></Link>
      <nav aria-label="Navegação principal"><a href="#como-funciona">Como funciona</a><a href="#organizadores">Para seu evento</a><a href="#duvidas">Dúvidas</a></nav>
      <Link href={demo} className="brand-nav-cta">Testar cardápio <ArrowIcon /></Link>
    </div></header>
    <main>
      <section className="brand-hero" id="proposta"><div className="brand-wrap brand-hero-grid">
        <div className="brand-hero-copy"><span className="brand-eyebrow"><span /> Tecnologia para festas e eventos</span>
          <h1>O rolê<br />não espera.<br /><em>Entra no pique.</em></h1>
          <p>Pedidos pelo celular. Retirada no balcão.<br />Mais espaço para viver a festa.</p>
          <div className="brand-hero-actions"><Link href={demo} className="brand-button lime">Experimentar demonstração <ArrowIcon /></Link><a href="#contato" className="brand-text-link">Quero para meu evento ↗</a></div>
          <p className="brand-demo-note"><span /> Produto em desenvolvimento · demonstração sem cobrança</p>
        </div>
        <div className="brand-stage" aria-label="Prévia ilustrativa do cardápio NoPique">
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
      <div className="brand-ribbon" aria-hidden="true"><div>NO SEU CELULAR <span>✳</span> NO RITMO DO EVENTO <span>✳</span> SEM INSTALAR APP <span>✳</span> NO PIQUE <span>✳</span> NO SEU CELULAR <span>✳</span> NO RITMO DO EVENTO</div></div>
      <section className="brand-section brand-wrap brand-reveal" id="como-funciona"><div className="brand-section-heading"><span className="brand-eyebrow">01 / A experiência</span><h2>Simples de entender.<br /><em>Fácil de entrar no ritmo.</em></h2><p>O fluxo que estamos construindo conecta quem pede a quem entrega.</p></div>
        <div className="brand-steps">
          <article><span className="step-index">01 <ArrowIcon /></span><h3>Abriu. Escolheu.</h3><p>O QR code leva ao cardápio da festa. O público escolhe os produtos no próprio celular.</p><span className="step-status">Explore o cardápio na demo</span></article>
          <article><span className="step-index">02 <ArrowIcon /></span><h3>Pediu. Confirmou.</h3><p>O pagamento será confirmado pelo sistema. Nesta versão, você experimenta um pedido simulado.</p><span className="step-status future">Pagamento real em desenvolvimento</span></article>
          <article><span className="step-index">03 <ArrowIcon /></span><h3>Retirou. Curtiu.</h3><p>A proposta é apresentar uma autorização de uso único e retirar no balcão indicado.</p><span className="step-status future">Validação de retirada em desenvolvimento</span></article>
        </div>
      </section>
      <section className="brand-organizers" id="organizadores"><div className="brand-wrap brand-organizer-grid brand-reveal">
        <div><span className="brand-eyebrow">02 / Para quem faz acontecer</span><h2>Sua festa tem<br />personalidade.<br /><em>A operação também.</em></h2><p>Um cardápio com a cara do seu evento, informação clara para o público e espaço para os parceiros que chegam junto.</p><a href="#contato" className="brand-button purple">Planejar meu evento <ArrowIcon /></a></div>
        <div className="brand-feature-grid">
          <article><span>↗</span><h3>O evento em primeiro plano</h3><p>Nome da festa, produtos, preços e ponto de retirada visíveis na mesma experiência.</p></article>
          <article><span>✳</span><h3>Parceiros no destaque</h3><p>Carrossel para artes e anúncios, com a NoPique abrindo a experiência. Teste a prévia local.</p></article>
          <article><span>＋</span><h3>Escolha sem confusão</h3><p>Carrinho com quantidades, total e indicação de produtos indisponíveis.</p></article>
          <article><span>Ⅱ</span><h3>Ritmo sob controle</h3><p>Experimente pausar pedidos na demonstração. O controle real por evento será uma próxima etapa.</p></article>
        </div>
      </div></section>
      <section className="brand-demo-band brand-wrap brand-reveal"><div><span className="brand-eyebrow">Menos explicação. Mais experiência.</span><h2>Experimenta.<br /><em>Depois a gente conversa.</em></h2><p>Monte um pedido na Festa do Campus e conheça o que já está funcionando no protótipo.</p><Link className="brand-button lime" href={demo}>Abrir Festa do Campus <ArrowIcon /></Link></div><Image src="/brand/nopique-contorno-grafite-v1.png" alt="Caveirinha NoPique com olhos de raio" width={300} height={300} /></section>
      <section className="brand-section brand-wrap brand-faq brand-reveal" id="duvidas"><div className="brand-section-heading"><span className="brand-eyebrow">03 / Sem mistério</span><h2>Antes de<br /><em>entrar no pique.</em></h2></div><div className="brand-faq-list">
        <details><summary>Precisa baixar aplicativo?</summary><p>Não. O protótipo funciona no navegador do celular ou computador. Cada evento terá seu próprio endereço de cardápio.</p></details>
        <details><summary>Já posso pagar uma bebida de verdade?</summary><p>Ainda não. A versão atual é uma demonstração com produtos fictícios. Pagamentos, estoque e validação de retirada reais precisam ser implementados e testados antes de um piloto.</p></details>
        <details><summary>Posso colocar a identidade da minha festa?</summary><p>Essa é a proposta. O protótipo já mostra uma página de evento e permite testar anúncios com imagens locais; as alterações ainda não são publicadas nem salvas por evento.</p></details>
        <details><summary>Como começamos um evento piloto?</summary><p>Primeiro entendemos o bar, os produtos, a equipe, a conectividade e onde ocorre a espera. O piloto depende dessa preparação e da conclusão das funções necessárias à operação real.</p></details>
      </div></section>
      <section className="brand-contact brand-reveal" id="contato"><div className="brand-wrap"><span className="brand-eyebrow">Próximo rolê: o seu.</span><h2>Vamos colocar sua<br />festa <em>no pique?</em></h2><p>Uma conversa sobre o seu evento é o primeiro passo.</p><a className="brand-button ink" href="mailto:contato@nopique.example">contato@nopique.example <ArrowIcon /></a><span className="contact-example">Contato de exemplo · endereço demonstrativo, ainda sem atendimento.</span></div></section>
    </main>
    <footer className="brand-footer brand-wrap"><Link href="/" aria-label="NoPique, início"><Image src={lightLogo} alt="NoPique" width={72} height={72} /></Link><p>O rolê acontece.<br /><strong>Você fica no pique.</strong></p><div><Link href={demo}>Demonstração</Link><a href="#duvidas">Perguntas frequentes</a><a href="#topo">Voltar ao topo ↑</a></div><span>© 2026 NoPique · Projeto em desenvolvimento.</span></footer>
  </div>;
}
