"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type FormEvent } from "react";

const LOGO = "/brand/nopique-contorno-grafite-v1.png";
type Advertisement = { id: string; title: string; description: string; image?: string };
const examples: Advertisement[] = [{
  id: "exemplo", title: "Sua marca também entra no rolê.",
  description: "Um espaço para os parceiros e as novidades da festa. Anúncio ilustrativo.",
}];

export function EventCarousel({ editorContainer }: { editorContainer?: HTMLElement | null }) {
  const [ads, setAds] = useState<Advertisement[]>(examples);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [message, setMessage] = useState("");
  const objectUrls = useRef<string[]>([]);
  const touchStart = useRef<number | null>(null);
  const count = ads.length + 1;
  const rotating = !paused && !interacting && !reducedMotion && !hidden;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(media.matches);
    const updateVisibility = () => setHidden(document.hidden);
    updateMotion(); updateVisibility();
    media.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      media.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % count), 8000);
    return () => window.clearInterval(timer);
  }, [count, rotating]);

  function navigate(index: number) {
    setActive((index + count) % count);
    setPaused(true);
  }

  function addAdvertisement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get("title") ?? "").trim();
    const description = String(data.get("description") ?? "").trim();
    const file = data.get("image");
    if (!title) { setMessage("Informe um título para o anúncio."); return; }
    if (ads.length >= 4) { setMessage("Limite de quatro anúncios nesta prévia. Remova os testes para começar de novo."); return; }
    if (!(file instanceof File) || !["image/png", "image/jpeg", "image/webp"].includes(file.type) || !file.size || file.size > 2 * 1024 * 1024) {
      setMessage("Escolha uma imagem PNG, JPG ou WebP de até 2 MB."); return;
    }
    const image = URL.createObjectURL(file);
    objectUrls.current.push(image);
    setAds((current) => [...current, { id: crypto.randomUUID(), title, description, image }]);
    setActive(count);
    setPaused(true);
    setMessage("Anúncio adicionado à prévia. A NoPique continua no primeiro slide. Alterações valem até recarregar.");
    form.reset();
  }

  return <>
    <section className="event-presentation" aria-labelledby="event-title">
      <div className="event-intro"><div><p className="eyebrow">Cardápio do evento</p><h1 id="event-title">Festa do Campus</h1></div><p>Balcão 01 · ao lado do palco<span>Evento demonstrativo</span></p></div>
      <div className="event-carousel" data-rotating={rotating} role="region" aria-roledescription="carrossel" aria-label="Destaques da festa" tabIndex={0}
        onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}
        onFocusCapture={(event) => { if (!(event.target instanceof HTMLElement) || !event.target.closest(".carousel-play")) setPaused(true); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") { event.preventDefault(); navigate(active + 1); }
          if (event.key === "ArrowLeft") { event.preventDefault(); navigate(active - 1); }
        }}
        onPointerDown={(event) => { if (event.pointerType === "touch") touchStart.current = event.clientX; }}
        onPointerUp={(event) => {
          if (touchStart.current === null) return;
          const distance = event.clientX - touchStart.current; touchStart.current = null;
          if (Math.abs(distance) > 50) navigate(active + (distance < 0 ? 1 : -1));
        }} onPointerCancel={() => { touchStart.current = null; }}>
        <div className="carousel-window">
          <div className="carousel-track" style={{ transform: `translateX(-${active * 100}%)` }} aria-live={rotating ? "off" : "polite"}>
            <div className="carousel-slide brand-slide" role="group" aria-roledescription="slide" aria-label={`1 de ${count}: NoPique`} aria-hidden={active !== 0} inert={active !== 0}>
              <div className="slide-copy"><span className="slide-kicker"><span aria-hidden="true">↗</span> Menos pausa. Mais festa.</span><h2>Seu pedido no<br /><em>ritmo da festa.</em></h2><p>Escolha sua bebida, monte seu pedido e aproveite a experiência.</p><a href="#cardapio" className="slide-cta">Explorar cardápio <span aria-hidden="true">↗</span></a><span className="slide-footnote">Pediu. Pegou. Partiu.</span></div>
              <div className="brand-slide-art"><span className="brand-orbit" aria-hidden="true" /><Image src={LOGO} alt="NoPique: caveirinha roxa com olhos de raio lima e contorno branco" width={1254} height={1254} sizes="(max-width: 720px) 190px, 340px" preload /><span className="art-label" aria-hidden="true">NO SEU RITMO ↗</span></div>
            </div>
            {ads.map((ad, index) => <div className={`carousel-slide ad-slide ${ad.image ? "ad-with-image" : "ad-example"}`} key={ad.id} role="group" aria-roledescription="slide" aria-label={`${index + 2} de ${count}: ${ad.title}`} aria-hidden={active !== index + 1} inert={active !== index + 1}>
              <div className="slide-copy"><span className="slide-kicker">Publicidade · {ad.image ? "prévia local" : "exemplo"}</span><h2>{ad.title}</h2><p>{ad.description}</p>{!ad.image && <span className="ad-example-label">Parceiros da Festa do Campus</span>}</div>
              <div className="ad-art">{ad.image ? <img src={ad.image} alt={`Arte do anúncio: ${ad.title}`} /> : <div className="ad-placeholder" aria-hidden="true"><span>Seu<br />anúncio<br /><em>aqui ↗</em></span></div>}</div>
            </div>)}
          </div>
        </div>
        <div className="carousel-controls">
          <button type="button" aria-label="Slide anterior" onClick={() => navigate(active - 1)}>←</button>
          <div className="carousel-dots">{Array.from({ length: count }, (_, index) => <button type="button" key={index} aria-label={index === 0 ? "Mostrar NoPique" : `Mostrar anúncio ${index}`} aria-current={active === index ? "true" : undefined} onClick={() => navigate(index)}><span /></button>)}</div>
          <span className="carousel-counter" aria-hidden="true">{String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
          <button type="button" className="carousel-play" disabled={reducedMotion} aria-label={paused ? "Ativar rotação automática" : "Pausar rotação automática"} onClick={() => setPaused((value) => !value)}>{reducedMotion ? "Manual" : paused ? "Reproduzir" : "Pausar"}</button>
          <button type="button" aria-label="Próximo slide" onClick={() => navigate(active + 1)}>→</button>
        </div>
      </div>
    </section>
    {editorContainer && createPortal(<details className="demo-controls ad-editor"><summary>Personalizar anúncios — demonstração local</summary>
      <p>Teste artes da festa neste navegador. A NoPique permanece como primeiro slide. As alterações são perdidas ao recarregar; este protótipo ainda não possui painel de publicação.</p>
      <form onSubmit={addAdvertisement}>
        <label>Título do anúncio<input name="title" maxLength={80} required placeholder="Nome do parceiro ou novidade" /></label>
        <label>Descrição curta<input name="description" maxLength={180} placeholder="Uma mensagem para o público da festa" /></label>
        <label>Imagem do anúncio<input name="image" type="file" accept="image/png,image/jpeg,image/webp" required /><small>PNG, JPG ou WebP · até 2 MB. A arte aparece inteira, sem cortes.</small></label>
        <div className="ad-editor-actions"><button type="submit">Adicionar anúncio à prévia</button><button type="button" onClick={() => { setAds(examples); setActive(0); setPaused(true); setMessage("Anúncios de teste removidos. Slide NoPique preservado."); objectUrls.current.forEach((url) => URL.revokeObjectURL(url)); objectUrls.current = []; }}>Remover anúncios de teste</button></div>
      </form><p role="status">{message}</p>
    </details>, editorContainer)}
  </>;
}
