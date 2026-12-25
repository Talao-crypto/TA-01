# Microinterações do cardápio DEMO

## Resultado final desta frente — 19/12/2026

**Fechamento posterior pelo coordenador:** tipos aprovados antes da suíte e depois do build; **52/52** jornadas gerais aprovadas (incluindo estas seis), **19/19** testes de regras e build isolado com código 0. Resultados consolidados em [CONTINUIDADE](CONTINUIDADE.md). O texto abaixo preserva o resultado e a divisão de responsabilidades desta frente na entrega original.

**Implementação e verificação direcionada concluídas.** Tipos/build e regressão integral ficam com o chat coordenador, conforme divisão autorizada. Não foram executados nesta frente. Alterações continuam sem commit na branch compartilhada `codex/equipe-e-pagina-comercial`, HEAD5531640; nenhum novo servidor ou dependência, nenhuma mudança em auth/banco/regras.

Entregues três refinamentos:

- Quantidade aplicada recebe realce de fundo de160ms, sem deslocar número/botões. Montagem/restauração e ação bloqueada não geram feedback; nova alteração/desmontagem/reduced-motion cancelam o efeito. O bounce repetitivo do contador geral foi removido.
- Limite demonstrativo aparece em texto junto ao valor10, com descrição acessível e anúncio no aria-live já existente. Indisponível ganhou contraste; foco e dimensões mínimas44px foram reforçados sem alterar as regras dos controles.
- Entrada já existente do resumo reduzida de300 para200ms e de12 para6px, sem escala. Itens novos no carrinho entram em200ms. Fechamento continua nativo/imediato, sem espera artificial e com devolução do foco. Reduced-motion mantém tudo funcional e sem animações.

Arquivos exclusivos desta entrega: `components/quantity-control.tsx`, `app/visual-refresh.css`, `tests/browser/microinteractions.spec.ts`, este documento e uma linha de texto em `components/event-menu.tsx`. `tests/browser/cart.spec.ts` foi apenas executado. Todos os seletores novos são restritos a #cardapio/#pedido ou ao resumo DEMO existente. Sem mudanças em headers/landing/auth, carrossel, catálogo, preços, quantidades permitidas, pagamento, pausa ou persistência.

| Verificação realmente executada | Resultado |
| --- | --- |
| Carrinho existente, desktop e mobile | **14/14 aprovados** na primeira execução combinada; cobre montagem, persistência, limites, JSON inválido, storage bloqueado, indisponível e pausa |
| Novas jornadas, desktop1440 e mobile320px | **6/6 aprovadas**,28,4s na rodada final; limite/teclado/estabilidade, resumo/Escape/foco, reduced-motion |
| Console/overflow | Nenhum pageerror nas jornadas de resumo; verificações horizontais aprovadas em320px e desktop |
| Inspeção visual | Produto/carrinho no limite e resumo desktop/320px inspecionados; rótulos legíveis, sem corte lateral. Resumo320px mantém rolagem interna existente |
| Git | diff--check dos arquivos já rastreados código0; base/branch conferidas e preservadas |

Comando da rodada final: `npm run test:e2e -- tests/browser/microinteractions.spec.ts --output=test-results/microinteractions-verified`, com `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000` e `PLAYWRIGHT_EXECUTABLE_PATH=C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`. Capturas temporárias ignoradas ficam nessa saída, em pastas por jornada/projeto: `produto-limite.png`, `carrinho-limite.png`, `resumo.png` e `resumo-reduced-motion.png`. Não foram criadas novas artes ou prévias públicas.

A execução combinada inicial terminou18/20 por medição inadequada de geometria; a seguinte terminou5/6 por ainda incluir o reveal do cartão. Histórico abaixo registra as correções. Teste final mede posição dos botões relativa ao grupo e suas dimensões, sem confundir o scroll/reveal existente com mudança de quantidade. A instrumentação de Window foi tipada como propriedade global opcional para corrigir TS2352 apontado pelo coordenador; rechecagem de tipos ainda cabe a ele, sem supressão de erros.

Próxima tarefa exata do coordenador: `npm run typecheck`; se aprovado, verificações finais gerais/build isolado em sequência conforme README, consolidando este resultado no checkpoint geral. Servidor3000/sessão98630 preservado. Sem commit/push/deploy. Não houve teste em aparelhos físicos/usuários; dinheiro real continua fora da demonstração.

## Histórico desta execução

## Checkpoint inicial — 19/12/2026

Autorizado em paralelo à revisão comercial. Branch compartilhada `codex/equipe-e-pagina-comercial`, base5531640, com autenticação/landing anteriores ainda sem commit. Preservar todos os arquivos; não trocar branch, resetar/stash, commitar/push/deploy, alterar regras, banco ou auth.

Arquivos desta frente: `components/quantity-control.tsx`, seletores exclusivos DEMO em `app/visual-refresh.css`, teste direcionado de cardápio e este documento. `components/event-menu.tsx` só se necessário para anúncio acessível de mudança realmente aplicada. Landing, header comercial e checkpoint geral são do outro chat; não editá-los.

Inspeção: quantidade e adicionar já têm alvos de44px; remover também já tem altura44px, mas sua largura não era explícita (conferência corrigida antes da implementação). Há bounce do contador, elevação de cartões e entrada de resumo300ms. Evitar acumular animações. Limite desabilita o botão+, mas falta explicação junto ao valor. Disponibilidade já é indicada em texto.

## Etapa implementada — aguardando verificação

1. Quantidade: breve realce de fundo160ms apenas após mudança do valor controlado. Sem animação na montagem/restauração; cancela em nova alteração/desmontagem ou preferência reduced-motion. Número e alvos permanecem no lugar. O contador geral perdeu o bounce repetitivo.
2. Estados/alvos: `Limite` visível em10, descrição acessível do limite demonstrativo e anúncio existente ampliado no máximo; contraste de indisponível reforçado. Alvos44px mantidos/explicitados, foco visível nos controles. Nenhuma regra de limite/preço/pausa/persistência alterada. Alteração no event-menu é somente texto do anúncio existente.
3. Resumo: entrada existente encurtada de300ms para200ms, com deslocamento de6px, sem escala/atraso de fechamento. Itens novos do carrinho também passam de250ms para200ms. Regras CSS novas só afetam cardápio/carrinho/resumo DEMO.

Arquivos alterados até aqui: quantity-control.tsx, event-menu.tsx (uma linha), visual-refresh.css e este checkpoint. Próximo passo: teste dirigido de limite/feedback/teclado/reduced-motion e regressões existentes de carrinho, com capturas temporárias em test-results; nenhum check executado ainda nesta frente.

## Primeira verificação

Comando executado no Edge, reaproveitando3000: `npm run test:e2e -- tests/browser/microinteractions.spec.ts tests/browser/cart.spec.ts --output=test-results/microinteractions`. **18/20 aprovados**,1,4min. As14 regressões existentes do carrinho passaram em desktop/mobile; resumo e reduced-motion também passaram nos dois perfis. Duas verificações novas de geometria compararam a caixa antes de foco/scroll com a caixa depois; teste ajustado para trazer controle à vista e focar antes de medir, sem mudar lógica do carrinho. Não declarar concluído enquanto as duas verificações não passarem.

Rodada direcionada de6 casos novos em execução com saída isolada `test-results/microinteractions-final`, incluindo viewport320px no projeto mobile. Capturas dos resumos já geradas; inspeção visual e estado de limite ainda pendentes. Sem build/typecheck/banco/auth ou novo servidor. Próximo passo exato: aguardar resultado da rodada nova, corrigir apenas problema comprovado, inspecionar produto/carrinho/resumo e consolidar este documento.

Segunda rodada: **5/6 aprovados**,31,8s. Desktop de limite também passou. No mobile, a diferença de13,7px corresponde ao reveal existente do cartão (14px), não ao controle: medição alterada para posição relativa ao grupo e dimensões do grupo, preservando verificação de estabilidade entre9 e10 sem confundir scroll/reveal. Capturas de produto desktop e resumo320px inspecionadas: conteúdo legível e sem corte lateral; resumo é rolável como antes. Checagem do coordenador encontrou TS2352 no cast de Window do teste; corrigido com declaração global opcional específica e leituras seguras, sem suprimir checagem. Não rodar typecheck nesta frente; o coordenador repetirá após fechamento.

Plano pequeno: (1) feedback discreto apenas quando o valor controlado mudar, limite textual e foco/alvos confortáveis; (2) substituir exageros existentes e reduzir entrada do resumo para200ms; (3) jornadas direcionadas desktop/celular320px/reduced-motion no servidor3000 existente, regressões de carrinho e inspeção de capturas. Sem novo Next dev, build/typecheck ou testes auth/banco nesta frente. Outro chat consolidará checks finais.

Referência: princípios de feedback imediato, elasticidade moderada/ação secundária e controle do movimento observados pelo chat coordenador no Reel público `https://www.instagram.com/reel/Dg3DnFGOvo9/`. Não se afirma análise integral própria do vídeo. Sem copiar mídia/código ou acrescentar biblioteca. Guias locais Next de CSS e componentes cliente consultados antes de codificar.

Próximo passo exato: implementar as2–3 melhorias nos arquivos exclusivos, executar Playwright com PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 e Edge instalado, registrar resultados reais aqui.
