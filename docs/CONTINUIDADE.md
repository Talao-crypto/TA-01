# Continuidade — NoPique

## Fechamento — base main

Em 10/12, Tales definiu esta versão como base `main` e autorizou o commit de fechamento. A branch local `main` foi criada a partir de `Testando` na base `aca5493`, preservando o histórico. Este fechamento reúne código, documentação, logos e testes em um commit; consultar `git log -1 --oneline` para o identificador. Índice e exclusões revisados, sem dependências, builds ou arquivos de ambiente. `git diff --cached --check` aprovado; verificações funcionais continuam as registradas abaixo. O fechamento é local, sem push/deploy; o remoto ainda tem somente `Testando`. Próxima sessão: começar uma branch `codex/descricao` a partir desta `main` para cada novo trabalho. As referências abaixo a entregas sem commit pertencem ao histórico anterior a este fechamento.

## Ajuste atual — navegação e movimento da logo

Concluído em 10/12: a logo superior usa `.brand-logo-motion` nas duas páginas, com o mesmo giro suave ao passar o mouse ou focar por teclado. Movimento reduzido desativa o efeito. Adicionado link explícito “Voltar ao início”, com seta, no cabeçalho do cardápio e layout adaptado ao celular.

Verificado: checagem de tipos aprovada; duas jornadas direcionadas (desktop e celular) aprovadas, incluindo retorno pelo novo botão, preservação do carrinho ao reabrir o evento e retorno pela logo. Inspeção adicional no Edge confirmou transformações idênticas nas duas logos, efeito desativado com movimento reduzido e botão acessível em 320 px sem rolagem horizontal. Captura `test-results/retorno-cardapio-320.png` inspecionada. Na inspeção inicial, a URL foi lida antes da transição do Link terminar; a repetição com espera pela rota passou. Próximo passo: Tales conferir os dois cabeçalhos. Sem novo build nesta alteração pequena de UI/navegação; o build anterior continua registrado no histórico. Sem commit, push ou deploy.

## Trabalho atual — revisão visual e logo clara

**Concluído e verificado em 10/12.** Referência estrutural fornecida por Tales: https://skipow.com.br/. Criada apresentação comercial própria em `/`, com abertura expressiva, prévia de celular em HTML, fluxo, recursos, FAQ e contato. Cardápio preservado em `/f/festa-do-campus`, com logo do cabeçalho voltando à apresentação. Mantida identidade roxo/lima e logo clara com contorno preto nas superfícies claras. Tales autorizou `contato@nopique.example` como contato exemplar; está identificado como demonstrativo e não há atendimento ou mensagens enviadas. Não foram copiadas artes, textos, métricas ou promessas da referência.

Resultado final: 24/24 jornadas de navegador aprovadas no Edge usando o servidor existente em 3000; depois de um ajuste cosmético no celular, 4/4 jornadas da apresentação repetidas e aprovadas. Nove regras do carrinho aprovadas, build isolado `.next-verify` e checagem de tipos em modo padrão aprovados. Capturas desktop e 320 px inspecionadas, salvas em `docs/previews/`. Sem alterações em pagamentos, autenticação ou banco; sem commit, push ou deploy. Próximo passo: Tales revisar a página inicial e a demonstração pela nova rota. Ao retomar, consultar esta seção antes do histórico abaixo.

Logo clara com contorno preto aplicada no cabeçalho e rodapé, preservando roxo/lima. Arte gerada com image_gen a partir da logo existente e copiada para `public/brand/nopique-contorno-preto-fundo-branco-v1.png`; variante escura permanece no banner e originais preservados. Prompt e aplicação em `docs/IDENTIDADE_VISUAL.md`.

- `app/visual-refresh.css`, carregado depois da estrutura: alinhamento de cabeçalho/conteúdo, hierarquia de texto, superfícies, cartões de alturas coerentes, preços/botões alinhados, controles discretos lado a lado no desktop e empilhados no celular, revisão de carrinho/resumo/rodapé.
- Animações CSS de entrada, cartões ao entrar na área visível, hover/toque, contador e resumo; `prefers-reduced-motion` desativa todo movimento. IntersectionObserver revela os cartões sem deixar conteúdo indisponível quando não há animação.
- Verificados visualmente desktop e tela de 320 px, sem cortes e sem rolagem horizontal. 20/20 jornadas de navegador aprovadas nesta versão, usando Edge e o servidor já aberto em 127.0.0.1:3000.
- Primeiro teste tentou subir outro servidor e foi impedido pelo lock de desenvolvimento existente. Adicionado `PLAYWRIGHT_BASE_URL` opcional na configuração para testar um servidor existente; quando ausente, mantém o servidor próprio em 3100. Não encerrar o servidor do usuário.
- `NOPIQUE_VERIFY_BUILD=1` seleciona saída fixa `.next-verify` para conferir build sem disputar a saída do servidor aberto. Diretório ignorado pelo Git. Build, tipos e regras foram concluídos com código 0. Os tipos padrão foram regenerados depois. Next acrescentou caminhos de tipos da saída isolada ao tsconfig; são gerados pelo framework e a saída continua fora do Git.

## Incremento atual — logo e carrossel

Implementado em 10/12: Tales pediu aplicar a logo e transformar o banner principal em carrossel para anúncios da festa, mantendo NoPique como primeiro slide. Aplicada a arte existente com contorno sobre grafite, copiada sem alteração para `public/brand/nopique-contorno-grafite-v1.png`, no cabeçalho e no banner. Original do outro chat preservado.

- `components/event-carousel.tsx`: primeiro slide NoPique fixo, anúncio de exemplo, setas, indicadores, teclado, gesto lateral, rotação a cada oito segundos, pausa/retomada, pausa em interação e aba oculta, respeito a movimento reduzido.
- Editor demonstrativo no próprio componente: título/descrição e imagem PNG/JPG/WebP até 2 MB, quatro anúncios no máximo (incluindo exemplo), visualização inteira sem corte. Arquivos ficam em memória por URLs locais de objeto, liberadas na remoção/desmontagem; sem envio a servidor ou persistência. Recarregar restaura o slide NoPique e o exemplo.
- Atualizados `components/event-menu.tsx`, `app/globals.css` e README. Criado `tests/browser/carousel.spec.ts` com três jornadas nos dois tamanhos. Não há biblioteca nova nem alteração no carrinho/pagamentos.
- Primeira execução: 18/20 jornadas passaram; duas falhas eram no teste de rotação com relógio instalado após temporizadores existentes e avanço que não processava os quadros intermediários. Teste corrigido: relógio instalado antes da navegação e avanço contínuo `runFor`. Repetição direcionada: 2/2 aprovadas (desktop e mobile). Todas as 20 jornadas tiveram aprovação; o último relatório contém apenas essa repetição direcionada. Nenhuma alteração de comportamento foi necessária após a execução principal.
- Incremento concluído. Capturas desktop e tela de 320 px inspecionadas: logo, textos, controles e cardápio sem corte/rolagem horizontal. A jornada principal do carrossel desktop foi repetida para conferir sua captura (1/1 aprovada). Validação final sequencial concluída: `npm run typecheck`, `npm test` (9/9) e `npm run build`, todos com código 0. `git diff --check` sem erros. Próximo passo: Tales abrir o protótipo, revisar o primeiro slide NoPique e experimentar as próprias artes em “Personalizar anúncios — demonstração local”. Persistência/publicação de anúncios continua futura. Retomar daqui, não da seção histórica abaixo. Sem commit, push ou deploy.

Atualizado em 10 de dezembro de 2026. Checkpoint principal; leia antes de continuar e confira arquivos reais e `git status`.

## Estado atual

**Incremento autorizado concluído e verificado.** Protótipo local responsivo da Festa do Campus, com cardápio, carrinho persistente, resumo fictício, disponibilidade por produto e pausa local de pedidos simulados. Nenhum commit, push, deploy, serviço pago ou mudança de configuração do usuário.

## Pasta efetiva e repositório

- Código: `C:\Users\tales\OneDrive\Desktop\TA-01`.
- Remoto conferido: `origin https://github.com/Talao-crypto/TA-01.git`; não foi alterado.
- Commit continua `aca5493 Initial commit`; somente README.md existia no início. Mudanças atuais estão locais e sem commit.
- Planejamento: `C:\Users\tales\OneDrive\Documents\ChatGPT\ambição` (README.md, PLANO_PROJETO.md, docs/BACKLOG.md, AGENTS.md). Documentos lidos; planejamento atualizado por outro chat e preservado nesta retomada. Não criar outro checkout ou aplicação em ambição.
- Identidade em `ambição\design\` pertence ao outro chat; não alterada. NoPique é o nome escolhido, mas identidade final não foi aprovada. Cores/fontes temporárias centralizadas em `app/globals.css`.

## Entregas e decisões

1. Checkout identificado pelo caminho do VS Code e confirmado pelo remoto/árvore limpa; nenhum clone duplicado ou remoto novo.
2. Ambiente Next.js 16.5.1, React/React DOM 19.3.1, TypeScript 5.9.3, tipos fixados e lockfile. Node verificado 20.17.0; npm 10.8.2; mínimo da stack Node >=20.9.0.
3. Cardápio em português com preços fictícios: água R$ 5, refrigerante R$ 7 e cerveja R$ 10 disponíveis; suco de uva R$ 8 indisponível. Balcão 01, ao lado do palco, identificado.
4. Carrinho: adicionar, ajustar e remover; quantidades inteiras de 0 a 10 por produto; cálculo em centavos; subtotal/total; persistência local tolerante a dados inválidos e armazenamento bloqueado; atalho no celular.
5. Simular pedido abre dialog acessível com resumo explicitamente fictício, sem cobrança, reserva ou autorização de retirada. Escape/botões fecham; foco retorna ao botão de simulação.
6. Indisponíveis são bloqueados na interface e nas regras locais de adição/restauração/resumo/simulação. Restaurar um carrinho antigo/adulterado elimina o item indisponível e preserva os válidos.
7. Componente pequeno “Controles da demonstração”: pausa bloqueia novas simulações, preserva o carrinho e permite ajustes. Desmarcar retoma. Controle vale somente para a página aberta; recarregar volta ao padrão aberto, mantendo o carrinho quando o armazenamento permite. Não representa acesso administrativo nem pausa de evento real.
8. Revisão visual: corrigida quebra da seta do nome e sobreposição de arte em 320 px; reforçado estado visual indisponível. Guias locais Next de componentes, CSS e typegen lidos conforme AGENTS acrescentado pelo framework.

## Verificações reais

| Comando/verificação | Resultado |
| --- | --- |
| Instalação inicial npm | 31 pacotes, código 0, zero vulnerabilidades reportadas naquele momento |
| Instalação local @playwright/test 1.65.2 | 3 pacotes, código 0, zero vulnerabilidades reportadas naquele momento; nenhuma biblioteca de UI/serviço adicionada |
| `npm test` após disponibilidade/pausa | Código 0; 9/9 testes de regras aprovados |
| `npm run test:e2e` com Edge | Código 0; 14/14 jornadas aprovadas, 58,7 s, desktop 1440×1000 e emulação mobile 390×844 |
| `npm run test:e2e -- --grep 'monta, persiste'` após CSS | Código 0; 2/2 aprovados, 26,1 s; inclui captura em 320×740 |
| `npm run build` final | Código 0; compilação, TypeScript e pré-renderização `/` e `/_not-found` aprovados |
| `npm run typecheck` final, executado sozinho | Código 0; `next typegen && tsc --noEmit`, geração de tipos e checagem aprovadas |
| Capturas inspecionadas | Desktop, celular, resumo fictício e 320 px; correções visuais conferidas |
| Documentação e Git | Links locais conferidos; `git diff --check` código 0; gerados/dependências ignorados; commit/remoto preservados |

As jornadas cobrem carrinho completo, totais, remoção, recarga, limite, dialog/Escape/foco, armazenamento corrompido/bloqueado, restauração com e sem itens válidos, descarte de indisponíveis, pausa/retomada/preservação e comportamento ao recarregar. São testes headless/emulação; não houve teste em aparelhos físicos, com usuários ou em festa.

Capturas da última execução estão em `test-results/cart-monta-persiste-simula-e-esvazia-o-pedido-{desktop,mobile}/`, ignoradas pelo Git. O último relatório automático registra apenas a repetição de 2 testes após CSS; o conjunto completo de 14 passou antes desse ajuste, sem mudança posterior nas regras.

## Erros e avisos tratados

- Tentativa inicial de revisão pelo plugin CUA falhou com `GetCursorPos failed: Acesso negado (0x80070005)`, antes de acessar janela; usada alternativa Playwright headless com Edge existente, sem download de navegador.
- Build inicial avisou sobre lockfile fora do checkout; raiz Turbopack explícita resolveu o aviso.
- Na verificação final, typecheck e build foram iniciados em paralelo e a regeneração de `.next/types` causou TS6053. Build passou. Causa corrigida no script: gerar tipos antes de tsc; execução final sequencial passou. **Não iniciar typecheck/build simultaneamente.**
- Avisos NO_COLOR/FORCE_COLOR do ambiente de testes e LF/CRLF do Git não impediram verificações; configuração do usuário preservada.
- `npm ls --depth=0` código 0 confirmou versões declaradas e listou auxiliares wasm como extraneous: @emnapi/runtime, @img/sharp-wasm32, tslib. Não houve reinstalação/prune nem impacto no build/testes.

## Arquivos desta entrega

- Atualizado: `README.md`, preservando o título original TA-01.
- Criados: `.gitignore`, `AGENTS.md`, `package.json`, `package-lock.json`, `next.config.ts`, `next-env.d.ts`, `tsconfig.json`, `tsconfig.tests.json`, `playwright.config.ts`.
- Aplicação: `app/layout.tsx`, `app/page.tsx`, `app/globals.css`.
- Componentes: `components/event-menu.tsx`, `icons.tsx`, `quantity-control.tsx`, `demo-controls.tsx`.
- Regras: `lib/catalog.ts`, `lib/cart.ts`.
- Testes: `tests/unit/cart.test.ts`, `tests/browser/cart.spec.ts`.
- Este checkpoint; criado também apontador em `ambição\docs\CONTINUIDADE.md` no início. Outros documentos de ambição foram atualizados pelo chat de acompanhamento, não por esta retomada.
- AGENTS/next-env tiveram blocos/imports gerados pelo próprio Next; manter instruções relevantes e não editar tipos gerados manualmente.

## Executar e retomar

Na pasta do checkout, dependências já estão instaladas: `npm run dev` e abrir `http://127.0.0.1:3000`. Ctrl+C encerra. Em outro ambiente use `npm ci` antes, conforme README. Nenhum servidor precisa estar rodando para retomar os testes; Playwright sobe seu próprio servidor em 127.0.0.1:3100 e o encerra.

Para verificar, executar em sequência: `npm run typecheck`, `npm test`, `npm run build`. Navegador: definir variável de processo PLAYWRIGHT_EXECUTABLE_PATH para `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe` e rodar `npm run test:e2e`; comando completo no README. Não há necessidade de reinstalar dependências para esta retomada.

**Próximo passo exato:** Tales executar `npm run dev` no checkout e revisar o cardápio, carrinho, suco indisponível e pausa local. Depois registrar feedback; não há pendência técnica conhecida neste incremento. Ao receber “continue”, ler este arquivo, conferir `git status --short`, README/AGENTS e arquivos reais; seguir a próxima orientação de Tales, sem ampliar para pagamentos automaticamente. Atualizar este checkpoint antes e depois de cada nova etapa pequena.

## Pendências fora deste incremento

Identidade definitiva, testes com usuários e aparelhos físicos, entrevistas e parceiro de piloto. Próximas telas do protótipo ainda não implementadas. Não há Pix, autenticação, banco, estoque/reserva real ou QR/autorização de retirada. Cálculo e bloqueios são locais demonstrativos e não oferecem segurança de operação real. Evolução para dinheiro real exige decisões comerciais de Tales, regras no servidor, transações, reconciliação e testes críticos/concorrência do plano. Nenhum serviço pago, publicação, commit ou push autorizado nesta entrega.
