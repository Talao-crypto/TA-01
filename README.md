# TA-01

## NoPique · protótipo local

O projeto agora tem uma apresentação comercial da **NoPique** na página inicial e uma experiência separada da **Festa do Campus**, com cardápio fictício, carrinho, totais e resumo simulado. A identidade usa roxo/lima, logo de fundo branco com contorno preto nas áreas claras e variante grafite no banner escuro.

Rotas: `/` apresenta a proposta, o fluxo, recursos, dúvidas e contato; `/f/festa-do-campus` abre o cardápio demonstrativo. O botão “Testar cardápio” conecta as duas páginas, e a logo do cabeçalho do cardápio volta à apresentação. O contato `contato@nopique.example` foi autorizado como exemplo; é fictício e deve ser substituído antes de divulgar o site comercialmente.

O cardápio também possui um botão visível “Voltar ao início”, adaptado ao celular. As logos superiores compartilham a mesma animação ao passar o mouse ou focar por teclado, respeitando movimento reduzido. Voltar à apresentação não apaga o carrinho salvo neste navegador.

Revisão final em 10/12/2026: 24 jornadas de navegador aprovadas, com repetição das quatro jornadas da apresentação após ajuste de celular; tipos, nove regras do carrinho e build aprovados. Prévias e prompt da logo estão no [guia visual](docs/IDENTIDADE_VISUAL.md).

**Demonstração — sem cobrança real.** Não há Pix, autenticação, banco, estoque real, reserva ou autorização de retirada. Os preços são locais para testar a interface; a implementação real precisará calcular e verificar preços no servidor. O protótipo não está pronto para dinheiro real.

### Executar

Requer Node.js >=20.9 e npm. Ambiente conferido: Node 20.17.0 e npm 10.8.2. Dependências fixadas no `package.json` e `package-lock.json`.

```powershell
cd C:\Users\tales\OneDrive\Desktop\TA-01
npm ci
npm run dev
```

Abra [o protótipo local](http://127.0.0.1:3000). Para encerrar, pressione Ctrl+C no terminal. Os comandos de servidor usam somente a interface local do computador.

O carrinho fica neste navegador e pode ser alterado ou apagado ao remover os itens. Se o armazenamento estiver bloqueado, funciona durante a sessão e informa a limitação. O limite de 10 unidades por produto é apenas da demonstração.

### O que experimentar

- **Logo e carrossel:** a logo de caveirinha/raios com contorno branco aparece no cabeçalho e no primeiro slide, reservado à NoPique. O banner tem setas, indicadores, navegação por teclado e gesto lateral no celular. A rotação muda a cada oito segundos; pode ser pausada/retomada, pausa ao passar o mouse e ao interagir e respeita a preferência de movimento reduzido.
- **Anúncios da festa:** abra “Personalizar anúncios — demonstração local” e acrescente título, descrição e imagem PNG/JPG/WebP de até 2 MB. Há limite de quatro anúncios, incluindo o exemplo. A arte aparece inteira, sem corte. Os arquivos ficam apenas na memória da página; nenhuma imagem é enviada a um servidor e tudo volta ao padrão ao recarregar. NoPique continua sempre na posição inicial. “Remover anúncios de teste” restaura o exemplo e volta ao slide NoPique. Um painel de anúncios com publicação e persistência por evento permanece futuro.

Verificação do carrossel em 10/12: as 20 jornadas de navegador tiveram aprovação (18 na execução principal e duas de rotação na repetição após corrigir o relógio do teste). Tipos, nove testes de regras e build passaram em sequência. O último relatório de navegador pode conter somente uma repetição direcionada; os resultados completos estão no checkpoint.

- **Cardápio e disponibilidade:** água R$ 5, refrigerante R$ 7 e cerveja R$ 10 disponíveis; suco de uva R$ 8 indisponível para demonstrar o bloqueio. A disponibilidade é definida por produto no catálogo fictício. Itens indisponíveis não entram no pedido, mesmo ao restaurar um carrinho antigo ou adulterado.
- **Carrinho:** adicionar, aumentar/diminuir e remover; valores em centavos, subtotal, total e acesso rápido ao pedido no celular. Dados locais inválidos são descartados sem impedir o uso.
- **Simulação:** “Simular pedido” abre o resumo fictício, sem cobrança, reserva ou autorização de retirada. Pode ser fechado pelo botão ou pela tecla Escape.
- **Pausa local:** expanda “Controles da demonstração” e marque “Pausar novos pedidos simulados”. O carrinho e seus valores são preservados, ajustes continuam permitidos e a simulação fica bloqueada com explicação. Desmarque para retomar. A pausa vale somente para a página aberta e volta ao padrão aberto ao recarregar; não controla um evento real nem representa acesso administrativo.

### Verificar

```powershell
npm run typecheck
npm test
npm run build
```

Execute essas verificações em sequência. `typecheck` gera os tipos do Next antes de conferir o TypeScript, inclusive antes do primeiro build.

Para executar o build local: `npm run start`, depois abra o mesmo endereço.

Os testes de regras cobrem quantidades, centavos, restauração, disponibilidade e pausa. As jornadas de navegador cobrem o fluxo do carrinho, recarga, resumo fictício, armazenamento inválido/bloqueado, limite de quantidade, descarte de indisponíveis e preservação do carrinho ao pausar/retomar em desktop e emulação de celular:

```powershell
npx playwright install chromium
npm run test:e2e
```

Alternativamente, use um navegador Chromium já instalado, sem baixar outro:

```powershell
$env:PLAYWRIGHT_EXECUTABLE_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
npm run test:e2e
Remove-Item Env:\PLAYWRIGHT_EXECUTABLE_PATH
```

Os testes sobem e encerram seu próprio servidor em `127.0.0.1:3100`; essa porta deve estar livre. Capturas e rastros de falhas ficam em `test-results/`, fora do Git.

Se já houver um servidor de desenvolvimento aberto, defina `$env:PLAYWRIGHT_BASE_URL = 'http://127.0.0.1:3000'` na sessão de teste para usá-lo. Remova essa variável ao terminar se desejar voltar ao comportamento padrão. Para verificar build em uma saída isolada, `$env:NOPIQUE_VERIFY_BUILD = '1'` seleciona `.next-verify`; remova a variável depois. As variáveis são apenas da sessão. Não executar checagem de tipos e build simultaneamente.

Verificação em 10/12/2026: 9 testes de regras e 14 jornadas de navegador aprovados no Edge em modo headless; fluxo principal novamente aprovado nos dois tamanhos após ajustes de CSS. Checagem de tipos e build passaram. Capturas revisadas em desktop, emulação de celular e largura de 320 px. Ainda não houve teste em aparelhos físicos ou com usuários.

### Organização e continuidade

A aplicação de logo para fundos claros, o acabamento da interface e as animações estão descritos no [guia visual](docs/IDENTIDADE_VISUAL.md). O cabeçalho e o rodapé usam branco com contorno preto; o banner escuro mantém sua variante própria.

- `app/`: página, estrutura e CSS; cores/fontes temporárias em tokens no início de `app/globals.css`.
- `app/visual-refresh.css`: revisão de alinhamentos, superfícies, tipografia, cartões e animações, importada depois do CSS estrutural. Todas as animações respeitam movimento reduzido.
- `app/brand-home.css` e `components/brand-home.tsx`: página de apresentação NoPique; `app/f/festa-do-campus/page.tsx` mantém o cardápio separado. A referência estrutural foi o site Skipow, com textos, arte e composição próprios e sem importar números ou promessas comerciais.
- `components/`: interface do cardápio, quantidades e resumo.
- `lib/`: catálogo fictício e regras locais do carrinho.
- `components/event-carousel.tsx`: banner e prévia local de anúncios; a primeira posição NoPique é fixa na configuração.
- `public/brand/nopique-contorno-grafite-v1.png`: cópia da arte existente, com fundo grafite opaco, usada sem alteração. Origem: `ambição/design/nopique/conceitos/2026-12-09-rodada-03-contorno/`. Não é uma versão transparente nem uma vetorização; original preservado.
- `public/brand/nopique-contorno-preto-fundo-branco-v1.png`: nova versão para áreas claras, editada pela ferramenta integrada de imagens; prompt e uso no guia visual.
- `tests/`: testes de regras e jornadas em navegador.
- [Checkpoint de continuidade](docs/CONTINUIDADE.md): estado real, decisões, verificações e próximo passo.

NoPique é o nome de trabalho escolhido por Tales. A identidade definitiva ainda não foi aprovada; a paleta é temporária. O planejamento permanece na pasta `C:\Users\tales\OneDrive\Documents\ChatGPT\ambição` (README, PLANO_PROJETO, BACKLOG e AGENTS), junto ao trabalho separado de identidade visual. Nenhum desses arquivos foi substituído.

Este incremento cobre somente cardápio e carrinho do comprador. As demais telas do protótipo, entrevistas com usuários e parceiro de piloto continuam pendentes.
