# NoPique — aplicação visual

Revisão de 10 de dezembro de 2026, solicitada por Tales: logo sobre branco com contorno preto nas áreas claras, revisão de alinhamento e acabamento da interface.

## Versões da marca

- `public/brand/nopique-contorno-preto-fundo-branco-v1.png`: fundo branco opaco, contorno preto, caveirinha e nome roxos e olhos de raio lima. Aplicada no cabeçalho branco e no rodapé.
- `public/brand/nopique-contorno-grafite-v1.png`: versão anterior com contorno branco sobre grafite. Mantida no banner escuro principal, sempre na primeira posição do carrossel.

As duas são imagens raster. A arte clara foi editada com a ferramenta integrada image_gen a partir da versão grafite; os originais foram preservados. A referência e o resultado foram inspecionados visualmente. Não foi feita vetorização.

## Interface

A referência fornecida por Tales foi [Skipow](https://skipow.com.br/), consultada em 10/12 para compreender a sequência comercial de explicação, demonstração e contato. A NoPique utiliza uma composição própria: abertura assimétrica, tipografia expressiva, roxo/lima, prévia de celular em HTML, fluxo em três etapas, recursos, FAQ e contato. Não foram usados os textos, fotografias, números comerciais ou promessas de desempenho da referência.

A apresentação está em `/` e o cardápio em `/f/festa-do-campus`. A prévia de celular é ilustrativa; o link abre o cardápio funcional. O contato de exemplo usa o domínio reservado `.example` e está identificado como demonstrativo, conforme pedido de Tales. Recursos futuros como pagamento e validação real são diferenciados da demonstração atual.

`app/visual-refresh.css` concentra o acabamento sobre a estrutura em `app/globals.css`: cores de superfície, largura de conteúdo, proporções do cabeçalho, hierarquia tipográfica, alinhamento dos produtos, botões, estados e comportamento responsivo. O carregamento ocorre em `app/layout.tsx` depois do CSS estrutural.

Animações: entrada do título/banner, revelação dos cartões quando entram na área visível, elevação ao passar o mouse, resposta ao adicionar itens, contador, resumo de pedido e transição do carrossel. A preferência `prefers-reduced-motion` desativa animações e transições e mantém o conteúdo disponível. O carrossel preserva os controles de pausa, teclado e gesto lateral.

O fundo branco da logo não deve ser aplicado como bloco em áreas escuras; nesses casos usar a variante grafite. O carrossel continua reservando a primeira posição para NoPique, com anúncios em sequência. Anúncios ainda são prévias locais em memória, não publicações por evento.

## Verificação e prévias

24 jornadas de navegador aprovadas após a separação das rotas; quatro jornadas da apresentação repetidas após o refinamento de celular. Tipos, nove regras do carrinho e build isolado aprovados. Revisadas capturas desktop e emulação de celular em 320 px; ainda sem teste em aparelhos físicos.

- [Abertura no computador](previews/nopique-home-desktop-v1.png).
- [Página completa em 320 px](previews/nopique-home-320-v1.png).

## Prompt efetivamente usado

```text
Use case: precise-object-edit. Edit the attached existing NoPique logo, preserving its exact recognizable design and arrangement: purple rounded skull, exactly two lime lightning-bolt eyes, triangular nose, three teeth, bold slightly italic purple lettering 'NoPique' below. User requests the light-background version. ONLY change the charcoal background to pure solid white #FFFFFF, and replace the white outline around the purple skull and purple lettering with a crisp moderate-width BLACK #18181B outline. The entire background, gaps around teeth, nose cutout and letter counters must be white, not charcoal. Keep purple and lime fills and all the shapes, proportions and spelling intact. One logo centered with breathing room, opaque white background, no black rounded-square tile, no shadow, no glow, no extra text or symbols. Flat clean graphic suitable for displaying in a white website header. Do not redesign the mark.
```
