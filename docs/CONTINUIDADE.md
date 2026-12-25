# Continuidade — NoPique

## Fechamento para versionamento — README e entrega consolidada

Tales solicitou README limpo com prints e commit disponível para puxar pelo Git. Este fechamento reúne o trabalho funcional já verificado abaixo, documentação reorganizada e quatro capturas novas em `docs/previews/readme-*.png`. Os prints foram feitos no ambiente local com dados fictícios, sem alterar estoque ou criar reservas; a sessão usada para capturar o painel foi encerrada. README usa links relativos e mantém o histórico neste checkpoint/guias, sem credenciais padrão.

Branch de entrega: `codex/equipe-e-pagina-comercial`; sem merge/reescrita da `main`, sem deploy. As menções a “sem commit” nas seções seguintes são registros históricos anteriores à consolidação; `git log -1`, `git status` e a referência remota são a fonte do estado de salvamento atual. O commit consolida equipe, gestão/catálogo, reservas, fluxos/visual e a documentação, preservando as decisões de avançar sem cobrança real.

Esta revisão alterou documentação e capturas, não o código validado na rodada de 40 testes PostgreSQL, 20 jornadas integradas, 60 regressões, 20 regras, tipos/build. Foram revisados os links/imagens, o diff e os candidatos ao Git; ambientes privados, caches, build e relatórios continuam ignorados. Não repetir testes da aplicação apenas por editar o README. Setup de banco/contas é local e não é transferido por pull.

## Avanço operacional — concluído no desenvolvimento

Tales autorizou painel, catálogo/estoque, integração de pedidos e trabalho paralelo. Três agentes entregaram catálogo/API/migração003, painel do organizador e pedidos pendentes/reservas/migração004; coordenador integrou comprador, consulta de reservas no painel, recuperação após resposta perdida, testes e documentação. Migração005 corrige somente o metadado alcoólico da cerveja fictícia não editada. DEMO antigo preservado; dados locais não foram importados para o servidor.

Branch `codex/equipe-e-pagina-comercial`, base `5531640`, alterações anteriores e conta X preservadas. Tudo continua sem commit/push/publicação. Tales confirmou explicitamente seguir sem cobrança real: provedor/recebedor não definidos, nenhum serviço pago contratado. Pix, webhook, reconciliação/devolução e QR/retirada conectada continuam pendentes. Nenhum endpoint aberto de confirmar pagamento foi criado. Estoque inicial zero exige configuração explícita pelo organizador; não representa capacidade física comprovada.

Entregas navegáveis: `/equipe/operacao` gerencia evento/balcão/pausa, cria/edita produtos e estoque digital com autorização de organizador. `/piloto/festa-do-campus` consulta catálogo, revisa e cria pedidos pendentes com reserva transacional de dez minutos, preço/versão conferidos no servidor, cookie privado e repetição idempotente. Painel consulta as últimas 50 reservas sem dados privados do comprador. Expiração é processada sob demanda, não por worker; recuperação após perder cookies ainda não existe. O núcleo legado de retirada permanece interno, separado deste fluxo e do DEMO local.

| Verificação final do incremento | Resultado |
| --- | --- |
| Migrações | 003/004/005 aplicadas em desenvolvimento e teste, sem reescrever 001/002 ou apagar bancos; seed repetível preserva alterações/estoque |
| `npm run test:integration` | **40/40**, PostgreSQL real, cinco suítes; catálogo/permissões/versões, reservas/última unidade/idempotência/expiração, consulta privada, núcleo legado e autenticação |
| `npm run test:staff:e2e` | **20/20**, 3,2 min, desktop e 320 px; painel, rascunhos simultâneos, reservas, HTTP/origem/preço, isolamento, resposta perdida e equipe |
| Repetição final do comprador conectado | **6/6**, 41,9 s, após limitar a espera de rede a 30 s e melhorar a mensagem de resultado incerto |
| `npm test` | **20/20** regras do DEMO |
| `npm run test:e2e` | **60/60**, 4,0 min; apresentação, carrossel/anúncios, carrinho, pedidos, balcão e microinterações anteriores |
| Tipos/build | `typecheck` código0 antes e após build; build `.next-verify` código0 com todas as novas rotas |
| Artefatos/Git | 19 manifests sem referência aos arquivos privados; nenhuma correspondência das configurações privadas nos estáticos; diff/check e links conferidos no fechamento |

Revisão encontrou e corrigiu perda potencial de rascunho de outro formulário ao salvar, foco após salvar e espera indefinida do PATCH. Recuperação de resposta perdida foi validada sem duplicar estoque/pedido. Primeira limpeza de fixtures de reservas precisou corrigir ordem de FKs; repetição passou. Uma filtragem por argumentos não selecionou testes no Windows; execução explícita do arquivo repetiu os seis casos com sucesso. Sem falhas de produto pendentes nas suítes executadas. Nenhuma alteração de aplicação depois das verificações finais; só documentação.

Servidor local preservado em `http://127.0.0.1:3000`, sessão **68339**. Para Tales: entrar como X, abrir a central, configurar estoque de teste e então abrir o cardápio conectado. As prévias e a entrega estão em [OPERACAO_CONECTADA](OPERACAO_CONECTADA.md), [PAINEL_ORGANIZADOR](PAINEL_ORGANIZADOR.md), [INCREMENTO_CATALOGO](INCREMENTO_CATALOGO.md) e [RESERVAS_DESENVOLVIMENTO](RESERVAS_DESENVOLVIMENTO.md). Próximo marco: ensaio com usuários e preparar o ciclo financeiro/expiração/pagamento tardio, auditoria e retirada autorizada, recuperação independente do navegador e manutenção periódica. Nenhum teste com aparelhos físicos ou prontidão para dinheiro real foi afirmado.

## Conta local de revisão X

Tales solicitou explicitamente uma conta fictícia para acessar a equipe. Conta X provisionada por CLI, vinculada como organizador somente ao contexto fictício Festa do Campus/Balcão 01. Login e consulta autorizada do contexto aprovados via HTTP; sessão de verificação encerrada. Credenciais geradas aleatoriamente e entregues em arquivo privado fora do repositório, sem senha em código, argumentos, logs ou documentação. Não há conta padrão criada pelo seed. A consulta inicial de contexto sem parâmetros retornou 403 corretamente; repetição com organização/evento/balcão corretos retornou 200. Nenhuma alteração no sistema de autenticação, commit ou publicação.

## Revisão do fluxo do comprador — 19/12/2026

**Concluída e verificada. Este é o estado mais recente do fluxo do comprador.** Tales autorizou organizar cardápio, carrinho, revisão, pagamento simulado e acompanhamento, com rodadas de teste e correção dos erros encontrados. Branch compartilhada `codex/equipe-e-pagina-comercial`, base `5531640`, e todas as alterações anteriores preservadas. Tudo permanece **sem commit**; sem nova branch, push ou publicação.

Escopo entregue: navegação do comprador separada dos controles DEMO, revisão sem sucesso antecipado, próxima ação destacada e testes de fluxo/falhas, inspeção visual, regressões, tipos e build. Pagamento continua explicitamente simulado, sem Pix, QR de autorização ou integração financeira nova. O TA-01 executou as regressões independentes de PostgreSQL/equipe no arquivo exclusivo [RODADA_REGRESSAO_EQUIPE](RODADA_REGRESSAO_EQUIPE.md).

Etapa funcional implementada: carrinho com nomenclatura própria, navegação do comprador/histórico, categorias que preservam itens, banner compacto, etapas compartilhadas e aviso de pedido em andamento. Revisão sem falso sucesso, ações fora da área rolável e edição com retorno de foco; pagamento de teste com próxima ação destacada. Controles/edição de anúncios foram agrupados em ferramentas recolhidas ao final. Corrigida mensagem de falha de atualização que mencionava carrinho indevidamente; ícone da aba agora usa a arte existente, após identificar 404 de favicon. Regras de preço, disponibilidade e transições preservadas.

Primeira rodada: tipos e 20/20 regras aprovados; 33/38 jornadas direcionadas passaram. Falhas: foco inicial da revisão nos dois perfis, seletor de alerta ambíguo em um teste e duas interrupções de navegação (`page.goto`/`ERR_NETWORK_IO_SUSPENDED`). Foco corrigido abrindo após montar o conteúdo e focando o título; seletor restrito à ação do produto. Repetição direcionada: **8/8 aprovadas**, 54,8 s. Último refinamento restaura a rolagem do resumo ao reabrir a revisão, com assert de título na viewport. Fechamento geral aprovado, sem alteração de aplicação depois dos checks abaixo.

TA-01 concluiu sua rodada independente: **23/23 testes PostgreSQL reais** e **6/6 jornadas da equipe** aprovados; porta 3101 encerrada e 3000 preservada. Detalhes no documento exclusivo da rodada. Tipos/build finais foram conferidos pelo chat coordenador.

| Verificação final desta revisão | Resultado |
| --- | --- |
| `npm run typecheck` | Código 0 antes da suíte e após o build |
| `npm test` | **20/20**, incluindo falha/repetição do pagamento simulado sem duplicar pedido |
| `npm run test:e2e -- --output=test-results/buyer-final` | **60/60**, 3,9 min; desktop/mobile, comprador, carrinho, pagamento/retirada DEMO, anúncios/carrossel e página comercial |
| `NOPIQUE_VERIFY_BUILD=1 npm run build` | Código 0, `.next-verify`; compilação, tipos e geração de rotas concluídos |
| Regressão independente do TA-01 | **23/23** PostgreSQL real e **6/6** equipe, sem correções de produto |
| Inspeção | Cardápio/pagamento em 320/390/768/1024/1440 px e balcão em 320 px sem overflow; fluxo inspecionado sem erros de console/pageerror. Prévias desktop, revisão, pagamento e retirada em 320 px inspecionadas |

Detalhes, arquivos e prévias em [FLUXO_COMPRADOR](FLUXO_COMPRADOR.md). O teste novo verifica também ações do resumo na viewport de 320×568, foco/teclado, edição após rolagem, filtros sem perda do carrinho, falha de pagamento e consulta de pedido em andamento. Testes não equivalem a validação com pessoas/aparelhos físicos.

Servidor preservado em `http://127.0.0.1:3000`, sessão **98630**. Retomada: revisar a experiência, conferir `git status --short` e aguardar autorização específica de Tales para commit/push. Próxima frente de produto: teste com usuários e integração autorizada de pedidos/estoque/reservas ao servidor; depois Pix/QR conforme dependências. Contato comercial real, recuperação segura e prontidão operacional continuam pendentes.

## Revisão comercial 2 — 19/12/2026

**Concluída e verificada.** Tales autorizou comparar Skipow e Reel `Dg3DnFGOvo9`, reforçar a apresentação comercial e colocar o chat TA-01 para trabalhar em paralelo. Branch compartilhada `codex/equipe-e-pagina-comercial`, base `5531640`; alterações anteriores de autenticação e landing preservadas. Tudo continua **sem commit**. Sem nova branch, push, merge ou deploy.

Entregas desta revisão:

- Cabeçalho em cápsula escura com logo em base branca, marca composta, navegação, acesso da equipe e chamada comercial. Menu móvel por cima do conteúdo, sem deslocar o hero, com Escape e retorno do foco.
- Benefícios sobre menor dependência de maquininhas extras, papel e vendedores circulantes; oportunidades de novos pedidos apresentadas como hipótese condicionada à operação e às integrações futuras. Sem percentuais, clientes ou resultados inventados.
- Comparação interativa de operação tradicional/digital, papéis de público/equipe/organização, situação atual versus futura, preparação do piloto, abordagem de custos e nove perguntas frequentes.
- Microinterações rápidas, entradas em sequência, feedback real ao copiar o contato de exemplo, pausa e movimento reduzido. Contato permanece fictício; não há envio de mensagens ou captação de leads.
- TA-01 concluiu três refinamentos no DEMO: realce apenas após mudança aplicada de quantidade, limite visível e foco/alvos reforçados, resumo com entrada mais curta. Nenhuma regra de pedido, pagamento, estoque ou autenticação foi alterada nesta revisão.

| Verificação final desta revisão, em 19/12 | Resultado |
| --- | --- |
| `npm test` | **19/19** regras do DEMO aprovadas |
| `npm run test:e2e` | **52/52** jornadas aprovadas, 3,1 min; desktop/mobile, página comercial, carrossel, carrinho, pedidos/balcão e microinterações |
| `npm run typecheck` | Código 0 antes da suíte e depois do build; correção de tipagem do teste novo incluída |
| `NOPIQUE_VERIFY_BUILD=1 npm run build` | Código 0, compilação e geração concluídas em `.next-verify`, preservando o servidor local |
| Inspeção visual | Sem overflow em 320/390/768/1024/1440 px; sem pageerrors na inspeção; menu não desloca o hero; cabeçalho e prévias inspecionados |

Registros detalhados: [revisão comercial](VISUAL_COMERCIAL.md) e [microinterações DEMO](MICROINTERACOES_DEMO.md). Os testes de autenticação/PostgreSQL registrados abaixo pertencem ao incremento anterior; não foram repetidos nesta revisão visual. Não houve teste em aparelhos físicos ou piloto com público.

Servidor de desenvolvimento preservado em `http://127.0.0.1:3000`, sessão **98630**. Para retomar: conferir `git status --short`, revisar a página e as alterações locais antes de um commit solicitado por Tales. Contato comercial real ainda depende de definição. A próxima frente funcional continua sendo integrar pedido/estoque/reservas ao servidor e autorizar as operações, antes de Pix e QR de retirada; dinheiro real permanece fora do DEMO.

## Incremento atual — acesso autenticado da equipe (19/12/2026)

**Concluído e verificado. Este estado final prevalece sobre o histórico abaixo.** Branch compartilhada `codex/equipe-e-pagina-comercial`, HEAD/base `5531640`, árvore inicialmente limpa. Todo incremento atual permanece **sem commit**, incluindo a landing coordenada. Nenhuma troca de branch/commit/push/merge/deploy. Os quatro arquivos de landing foram editados exclusivamente pelo outro chat: `components/brand-home.tsx`, `app/brand-home.css`, `tests/browser/home.spec.ts` e `docs/VISUAL_COMERCIAL.md`; preservados nesta execução de auth.

Escopo: login/logout da equipe por biblioteca estabelecida; sessões persistidas/expiração/revogação; autorização no servidor por organização/evento/função/balcão. Provisionamento só por CLI com senha privada. Novas rotas `/equipe/login` e `/equipe`, CSS importado no layout próprio. Comprador sem cadastro; balcão DEMO aberto separado. Sem expor criação/retirada reais, Pix/QR/reservas.

### Resultado final e retomada

Entregues Better Auth 1.7.31 fixada/lockfile, migração incremental 002 (001 preservada), identidades/vínculos com FK composta/funções restritas, sessões PostgreSQL absolutas de 8h sem cookie cache/renovação, logout e revogações. Cadastro público fechado; só login/logout expostos, origem/CSRF e callback fixo, erros genéricos, throttle persistido local agregado de 5/60s. DTO autorizado somente leitura em /equipe/contexto, sem token no JSON. Provisão/revogação por scripts/staff-manage.mjs com senha em entrada privada, sem conta/senha padrão. Dados DEMO não foram importados. Nenhuma conta criada em nopique_dev.

Arquivos centrais: server/staff-{auth,access,runtime,provision}.ts; app/equipe/**; app/api/equipe/auth/[...all]/route.ts; db/migrations/002_staff.sql; scripts/{runtime-node,staff-setup,staff-manage}.mjs; testes PG/HTTP/CLI e tests/staff-browser; playwright.staff.config.ts. README/AGENTS/.env.example e guias atualizados, planejamento/backlog/checkpoint da pasta ambição também. CSS da equipe só no layout próprio. Prévias desktop 1440/320 inspecionadas: foco, texto de estado, movimento reduzido e sem overflow horizontal.

| Verificação executada em 19/12 | Resultado final |
| --- | --- |
| db:status / db:migrate | PostgreSQL 18.7 existente ativo em 55432; 002 aplicada em dev/test, sem recriar/apagar 001/cluster |
| npm run test:integration | **23/23**, PostgreSQL real, 14,9s na última rodada:12 núcleo + 11 equipe/HTTP/CLI; expiração/revogação, escopo/função, origem/redirect, cookies HTTP/HTTPS, throttle e CLI privado |
| npm run test:staff:e2e | **6/6**, 40,5s na última rodada, Edge headless desktop 1440/320, servidor próprio em 3101/banco de teste guardado |
| npm run test:e2e | **40/40**, 2,8min, reaproveitou 3000; pedido/balcão/carrinho/pausa/anúncios/carrossel/landing; após duas regras CSS finais, responsável pela landing repetiu 4/4 de movimento em 16,5s |
| npm test | **19/19** regras existentes |
| NOPIQUE_VERIFY_BUILD=1 npm run build | Código 0, saída .next-verify; último build sem aviso de tracing |
| npm run typecheck | Código 0 depois do build; tipos padrão regenerados pelo Next, sem edição manual de next-env |
| Tracing/segredos/Git | 11 manifests .nft sem referência aos arquivos privados; 0 segredo nos estáticos; 0 valores privados em 41 candidatos Git; diff--check código0; env/saídas ignorados |

Node global 20.17 não foi alterado. Scripts selecionam Node 24.22.3 já existente por processo (mínimo 22.12) e carregam .env.database.local/.env.staff.local antes de iniciar Next/CLI, fora do grafo de tracing. Aviso de tracing do primeiro build resolvido com esse ajuste e build limpo repetido; aviso de hidratação/"1 Issue" das capturas também resolvido aguardando formulário hidratado, sem esconder o problema. Não ficaram falhas de teste pendentes.

Servidor 3000 atual é do outro chat, sessão **98630**, reiniciado por seu responsável já com launcher final; não encerrá-lo. Conferidos diretamente HTTP200 /equipe/login com formulário e redirecionamento de /equipe anônimo para entrada. Servidor 3101 dos testes encerrou normalmente. Para retomar/revisar: `git status --short`, `npm run db:status`, ler [ACESSO_EQUIPE](ACESSO_EQUIPE.md) e executar provisionamento privado descrito ali se quiser conta de revisão; abrir /equipe/login, conferir vínculo, recarregar e sair. Não há credenciais públicas a informar.

Pendências: integrar pedido com servidor/estoque/reservas e recuperação segura do comprador; vincular auditoria (actor_id UUID atual é fixture, ID Better Auth é textual) por migração/mapeamento no servidor e verificar autorização dentro de cada operação/transação. Depois QR/Pix conforme dependências. Throttle atual é agregado local; hospedagem/proxy confiável, operação de contas, retenção/monitoramento e ensaio ainda exigem preparação. Não houve teste com usuários/aparelhos físicos nem prontidão para dinheiro real. Landing coordenada e estudo de efeitos estão em [VISUAL_COMERCIAL](VISUAL_COMERCIAL.md).

### Histórico de execução deste incremento

Etapas: (1) banco/documentação/biblioteca; (2) migração 002, autenticação e provisionamento; (3) área restrita/contexto e testes PostgreSQL/HTTP/CSRF; (4) checks finais sequenciais e docs. PostgreSQL existente confirmado ativo em 55432, sem recriar/apagar cluster. Guias Next sobre biblioteca, sessões em banco e DAL lidos; consultar também rotas/cookies ao implementar. Nenhum build/typecheck enquanto a parte funcional está em implementação. Resultado histórico 19/34/12 não é validação desta mudança.

Decisão/etapa 1: Better Auth **1.7.31** instalada com versão exata; tsx **4.23.16** como executor TS de CLI/testes ESM, sem copiar criptografia. Documentação oficial consultada sobre senha/cadastro fechado, sessões em banco sem cookie cache, rate limit em banco, CSRF/origem e nomes customizados. PostgreSQL existente ativo. A instalação terminou com código 0/zero vulnerabilidades reportadas, mas avisou que dependências exigem Node >=20.19 (global atual 20.17). Conferir runtime Node já incluído no Codex e usar por processo sem alterar instalação/PATH global; documentar a compatibilidade e o reinício do servidor quando necessário. Não enfraquecer/pinar biblioteca criptográfica antiga para contornar isso.

Etapa 2 em andamento antes de editar: migração 002 (tabelas da biblioteca + identidades/vínculos), configuração server-only, cadastro fechado, allowlist de rotas de auth, sessões persistidas e provisionamento CLI. CSS somente layout /equipe. Próximo passo exato: implementar e testar funções com runtime compatível e PostgreSQL real; não rodar build/typecheck ainda. Primeira tentativa de inserir checkpoint encontrou cabeçalho histórico diferente e não alterou arquivos; contexto relido/preservado.

### Checkpoint do incremento de equipe — etapa funcional

Migração **002_staff.sql** aplicada em nopique_dev e nopique_test, sem alterar 001. SQL da biblioteca gerado com getMigrations/compileMigrations e revisado; vínculos próprios com FK composta. Novos módulos server/staff-* e scripts de ambiente/provisionamento/revogação, páginas /equipe/login e /equipe, consulta autorizada somente leitura /equipe/contexto e handler fechado de auth. Nenhum endpoint de pedido/retirada exposto. Cadastro público e GET de sessão não são montados; JSON de login não entrega token.

`npm run db:status`, `db:compile`, `db:migrate` e **22/22 testes PostgreSQL reais** (12 núcleo + 10 auth/HTTP), código 0, executados. Testes verificaram login/cookie HTTP/HTTPS, sessão persistida, expiração, logout, revogação, FK/função/contextos cruzados, CSRF/redirect e throttle persistente. Runtime Node 24.22.3 já existente usado por processo; tsx foi removido, não faz parte da solução. Node global/PATH e servidor 3000 preservados.

Criadas jornadas dedicadas em tests/staff-browser e playwright.staff.config.ts, porta 3101 e saída .next-auth-test, banco nopique_test marcado, sem traces/vídeos/capturas de credenciais. **Ainda não executadas** neste checkpoint. Próximo comando: `npm run test:staff:e2e` com PLAYWRIGHT_EXECUTABLE_PATH apontando Edge. Depois tipos, regras, regressões existentes e build isolado, em sequência; finalizar documentação. Landing coordenada concluída pelo outro chat: 8 jornadas históricas desta sessão, descritas em docs/VISUAL_COMERCIAL.md; preservar quatro arquivos exclusivos. Nenhum commit/push.

### Checkpoint — equipe funcional verificada, regressões finais em andamento

`test:staff:e2e` **6/6 aprovado** em 42,6s; repetido depois de ajustar espera de hidratação das capturas: **6/6 em 1,1min**, sem aviso de hidratação. Primeiro preparo de teste falhou por import.meta num arquivo transformado em CommonJS, corrigido com createRequire(caminho absoluto). Primeira rodada executada teve 3/6 por timeout frio de compilação e seletor de alerta que também pegava o announcer do Next; corrigidos teste/espera. Formulário reforçado com method POST e botão só habilitado após hidratar, impedindo fallback de senha em URL. Aviso/"1 Issue" vinha do screenshot do Playwright que põe caret-color antes da hidratação: aguardado botão habilitado, nova captura limpa inspecionada, sem esconder a causa.

Tipos e 19/19 regras passaram. Teste CLI real acrescentado: provisionamento privado, duplicação recusada, revogações por comando e nenhuma senha na saída; suíte **23/23 PostgreSQL real**, 19,7s, código0. Expiração absoluta também confere que leitura não estende prazo. Exemplo de segredo comentado para não substituir o segredo gerado ao copiar configuração; runtime exige os 48 bytes hex do setup. Esse último endurecimento ainda pede repetir integração/checagem final. `.env.staff.local` gerado/ignorado e nenhum usuário criado em nopique_dev.

Previews de login e área restrita em docs/previews/nopique-equipe-*-v1.png: desktop 1440 e 320px, sem overflow; nomes fictícios, sem senha/token. Landing coordenada agora tem **10 jornadas** (5 por projeto), com efeitos estudados do Reel registrados em docs/VISUAL_COMERCIAL.md. Regressão completa atual **40 jornadas** em execução reaproveitando servidor3000 do outro chat. Servidor 3101 próprio já encerrado automaticamente pelos testes. Próximo comando após regressões: `npm run test:integration`; depois `NOPIQUE_VERIFY_BUILD=1 npm run build` e `npm run typecheck`, em sequência; consolidar docs/resultados. Não tocar servidor3000, ele ainda usa Node20 e será reiniciado pelo responsável. Nenhum commit/push.

### Checkpoint anterior aos últimos checks de equipe

Carregamento de arquivos privados movido de server/staff-runtime.ts para scripts/runtime-node.mjs, antes de iniciar Next/CLI: remove acesso dinâmico de filesystem do grafo da aplicação. Primeiro build compilou mas avisou sobre tracing do projeto inteiro; não considerar esse aviso resolvido sem repetir build. Após mudança: **23/23 PostgreSQL reais em14,9s e6/6 browser equipe em40,5s**, ambos código0. Regressão40/40 geral passou em2,8min. Build isolado final em execução; depois rodar typecheck padrão para regenerar next-env. Próximo comando: aguardar build; se aprovado, `npm run typecheck` e conferir manifests .nft/estáticos sem arquivos/valores privados.

Servidor 3000 foi reiniciado pelo responsável do outro chat, sessão21512, usando Node24 antes do ajuste final do launcher. HTTP/login200 e formulário disponível conferidos após ajuste; um novo reinício pelo responsável é recomendado para testar o carregamento privado no startup final. Não encerrar esse processo. Servidor 3101 dos testes próprios foi encerrado normalmente. Outro chat fez duas regras CSS finais de pausa e repete só4 jornadas afetadas; não editar seus arquivos.

Dependência identificada/documentada para próxima integração: actor_id UUID das fixtures de retirada ainda não recebe o ID textual do Better Auth. Antes de ligar operações, migrar auditoria/vínculo ou mapear no servidor com FK/testes; não passar DTO direto ao núcleo. Isso não bloqueia a área de equipe, que não expõe pedidos/retiradas. Varredura em 41 candidatos Git retornou0 ocorrências dos valores de segredo/URLs privados; exclusões .env e saídas confirmadas. Sem commit/push. Checkpoint final deve substituir status inicial "em andamento" quando todos os checks terminarem.


## Preparação para commit — 19/12/2026 (histórico anterior ao incremento de equipe)

Tales pediu preparar as duas entregas para ele fazer o commit. Branch `codex/nucleo-servidor`, base `ad94a6c`: pedido/balcão DEMO e núcleo PostgreSQL serão selecionados juntos. Nenhum commit, merge, push ou deploy executado nesta preparação. O estado de salvamento após esta nota deve ser conferido com `git status` e `git log`, pois o commit será feito por Tales.

Verificações repetidas nesta preparação: checagem de tipos aprovada; 19/19 testes de regras aprovados; 12/12 testes de integração em PostgreSQL real aprovados, incluindo concorrência; build isolado `.next-verify` aprovado e tipos padrão regenerados em seguida. Nenhum código funcional foi alterado. As 34 jornadas de navegador aprovadas em 13/12 continuam sendo evidência histórica; não foram repetidas nesta preparação.

Arquivos candidatos revisados, incluindo exemplo fictício de ambiente, scripts, migrações, testes e prévias. Verificação de valores das credenciais locais e padrões de segredo sem ocorrências nos 62 arquivos candidatos. `.env.database.local`, builds, dependências, runtime e dados PostgreSQL permanecem fora da seleção. README ajustado para consultar o estado Git em vez de manter uma afirmação de ausência de commit que ficaria desatualizada. A pasta de planejamento `ambição` tem Git separado e não foi incluída no índice deste checkout.

Próximo passo: conferir `git diff --cached --stat` e fazer o commit com a mensagem sugerida `feat: adiciona fluxo DEMO de pedidos e núcleo PostgreSQL`. Depois, o próximo incremento técnico continua sendo identidade/sessões e autorização da equipe; as telas ainda são locais e Pix, estoque/reservas e QR de retirada permanecem pendentes.

## Incremento atual — núcleo interno PostgreSQL

Autorizado em 13/12/2026. **Concluído e verificado.** Esta seção prevalece sobre entregas anteriores abaixo.

### Estado final para retomada

- Branch: `codex/nucleo-servidor`, HEAD/base main `ad94a6c`. Carregou TODA a entrega anterior DEMO ainda sem commit; ela e este núcleo permanecem no working tree, não salvos por commits. Nenhum reset/stash/merge/commit/push/deploy foi feito.
- Entregue núcleo interno `server/` + PostgreSQL real, migração/seed idempotentes, snapshots e preços pelo banco, FKs compostas de contexto, estados financeiro/atendimento separados e retirada integral com UPDATE condicional/registro/unicidade na mesma transação. Sem API/Server Action; ator/contexto são fixtures, não autenticação. UI/localStorage não foram integrados/importados.
- Ambiente: PostgreSQL portátil 18.7/EDB verificado por checksum em `%USERPROFILE%\.cache\nopique-postgres-18.7`, próprio deste projeto, ativo em 127.0.0.1:55432. Bancos nopique_dev/nopique_test separados; sem serviço Windows, Docker/global ou fornecedor externo. `.env.database.local` gerado e ignorado, sem valores impressos.

| Verificação executada em 13/12 | Resultado real |
| --- | --- |
| db:migrate / db:seed em desenvolvimento | Código 0, seed fictício |
| npm run test:integration | **12/12 aprovados**, PostgreSQL 18.7 real, 1,5 s; duas conexões observadas esperando lock, exatamente uma retirada persistida |
| npm run typecheck | Código 0 |
| npm test | **19/19 aprovados**, regras DEMO preservadas |
| NOPIQUE_VERIFY_BUILD=1 npm run build | Código 0, rotas anteriores preservadas, nenhum endpoint novo |
| npm run test:e2e | **34/34 aprovados**, 2,2 min, Edge headless desktop/mobile incluindo 320 px |
| db:stop → db:local → db:check | Código 0, somente cluster próprio, dados/configuração preservados |
| Git/documentação | diff --check e links locais conferidos; .env.database.local/.server-build/.next/.next-verify ignorados; só .env.example fictício é arquivo candidato |

- Arquivos novos deste incremento: `db/migrations/001_core.sql`, `db/seed.sql`; `server/database.ts`, `server/migrations.ts`, `server/orders.ts`; `scripts/postgres-local.mjs`, `scripts/database.mjs`; `tests/integration/postgres.test.ts`; `tsconfig.server.json`, `.env.example`, `docs/NUCLEO_SERVIDOR.md`.
- Alterados neste incremento: package.json/lockfile (pg 8.23.1, tipos 8.23.1, server-only 0.0.1 e scripts), .gitignore/tsconfig (excluir compilação interna), README/AGENTS/checkpoint. Planejamento README/PLANO_PROJETO/docs/BACKLOG atualizado em ambição. O working tree também mostra arquivos da entrega DEMO anterior: preservá-los, não atribuir tudo a este incremento.
- Artes, landing, carrossel, anúncios e componentes DEMO não foram alterados por este incremento; 34 regressões passaram. Next alternou imports gerados em next-env durante build/dev; sem reversão manual de trabalho anterior. A última execução Playwright encerrou seu servidor em 3100; PostgreSQL portátil próprio permanece ativo.
- Próximo passo exato: para conferir esta base, `npm run db:status` e `npm run test:integration` no checkout; se o banco estiver parado, `npm run db:local` primeiro. Para encerrar só este banco, `npm run db:stop`. Instruções/modelo/limites em `docs/NUCLEO_SERVIDOR.md`. Não reinstalar dependências nem apagar banco ao retomar.
- Próximo incremento técnico: identidade/sessões e autorização da equipe por organização/evento/função, revogação e isolamento; depois integração de pedidos e estoque/reservas/expiração; só então credencial/QR e Pix conforme dependências. Não expor funções internas aceitando contexto do cliente. Não há dinheiro real, recuperação segura do comprador, estoque real, RLS/privilégios mínimos prontos ou prontidão operacional. Entrevistas, piloto e testes com usuários continuam pendentes.

### Registro das etapas (histórico deste incremento)

- Checkout `C:\Users\tales\OneDrive\Desktop\TA-01`, HEAD/main `ad94a6c`, branch encontrada `codex/pedido-balcao-demo`. A entrega DEMO inteira permanece sem commit (arquivos modificados e novos). Uma branch não salva essas alterações: preservar tudo, sem reset/stash/limpeza.
- Plano curto: (1) conferir ambiente e criar `codex/nucleo-servidor` a partir da mesma base main carregando alterações; (2) migração/seed fictício e acesso PostgreSQL mínimo; (3) núcleo interno de criação/consulta e retirada integral transacional, sem rotas/APIs; (4) testes reais PostgreSQL e checks existentes; (5) documentação/plano/backlog/checkpoint com resultados reais.
- Sem Pix, autenticação fictícia, estoque parcial, importação do localStorage ou endpoints abertos. Contexto de testes é fixture, não autorização real. A UI DEMO, artes, landing/carrossel e anúncios devem permanecer intactos.
- Primeira inspeção: docker/psql/pg_ctl não encontrados no PATH, sem serviço/processo correspondente retornado e sem diretórios PostgreSQL/Docker usuais. Isso não prova ausência. Não instalar serviços Windows, Docker/global ou contratar banco externo. Investigar caminhos locais adicionais e alternativa PostgreSQL portátil só de desenvolvimento; se inviável, registrar integração pendente sem substituir por mock/SQLite.
- Lidos AGENTS/README/checkpoint/guia visual e planejamento/backlog. Verificações 19/34 anteriores são históricas; novos checks ainda não executados.

Etapa 1 concluída: `codex/nucleo-servidor` criada a partir de main/ad94a6c com TODAS as alterações locais, inclusive arquivos novos DEMO, preservados. Nenhuma evidência adicional de PostgreSQL instalado/utilizável, configuração .env de banco ou variáveis de banco retornada. Porta web 3000 não respondeu. Guia local Next sobre `server-only` lido.

Decisão técnica: SQL e driver `pg` sem ORM. Documentação oficial node-postgres (transações no mesmo client, consultas parametrizadas) e PostgreSQL (UPDATE/locks/FKs) consultada. npm confirmou e instalação fixou `pg 8.23.1`, `@types/pg 8.23.1`, `server-only 0.0.1`; instalação código 0, zero vulnerabilidades reportadas. Uma leitura de guia visual usou por engano a pasta de planejamento e falhou; leitura corrigida no checkout, sem alteração de arquivos.

Etapa 2 **em andamento antes de editar**: preparar PostgreSQL 18.7 portátil no cache do usuário, sem serviço/global, a partir de ZIP EDB indicado no site oficial PostgreSQL. SHA256 publicado verificado na fonte: `c9bf7cec5fc3943bd89a3212db22d23394b1b14fa021432395bd1cbd05e77347` para `postgresql-18.7-4-windows-x64-binaries.zip`. Download/execução ainda pendentes. Configuração somente local, bancos nopique_dev/nopique_test separados, credenciais geradas em arquivo ignorado e nunca impressas. Implementar migrações/seed/núcleo enquanto prepara ambiente; se binários indisponíveis, manter integração pendente explicitamente.

Progresso da etapa 2: scripts portáteis e SQL/núcleo internos criados. Download oficial concluído (389.514.203 bytes), SHA256 confere com a fonte EDB. A extração chamada pelo auxiliar Node falhou antes de executar PostgreSQL; investigação de ferramenta de extração em andamento, sem alteração em banco existente. Não declarar integração validada.

Criados `db/migrations/001_core.sql`, `db/seed.sql`, `server/database.ts`, `server/migrations.ts`, `server/orders.ts`, `scripts/database.mjs`, `scripts/postgres-local.mjs`, `tsconfig.server.json`, `.env.example`; scripts npm de banco e exclusão `.server-build`. `npm run db:compile` passou. FKs compostas, total/itens com constraint diferida e retirada única por pedido; atualização condicional e registro na mesma transação. Nenhuma rota/ação financeira exposta.

Extração direta pelo PowerShell disponível avançou e gerou `runtime/pgsql/bin/postgres.exe`; extração completa ainda deve ser confirmada na sessão 96097. A falha do auxiliar era na chamada da ferramenta de extração, não no checksum. Criados 10 testes de integração em `tests/integration/postgres.test.ts`; `npm run db:compile` novamente passou. A suíte não pula quando falta PostgreSQL: falha explicitamente. Teste concorrente exige duas conexões observadas esperando lock real, depois confere um único registro persistido. Limpeza restrita aos UUIDs de fixtures desta execução, somente nopique_test local marcado e com opt-in explícito, sem DROP/TRUNCATE/bancos existentes.

Ambiente resolvido: extração direta pelo PowerShell 7 concluiu; auxiliar passou a usar `tar.exe` nativo para extração. PostgreSQL 18.7 foi inicializado e ficou pronto em 127.0.0.1:55432. A chamada pg_ctl com pipe manteve o launcher Node aguardando após o servidor estar pronto; ajustada para stdio ignorado, encerrado somente o launcher identificado PID 20756 (não o servidor), e nova execução completou. Bancos nopique_dev/nopique_test separados e .env.database.local gerado/ignorado; valores nunca impressos. Uma tentativa antecipada de db:migrate antes de o setup concluir falhou pela ausência desse arquivo (sem conexão/mudança de banco).

Etapa 3 concluída na execução inicial: `db:migrate` e `db:seed` código 0 em nopique_dev. `npm run test:integration`: **10/10 aprovados em PostgreSQL 18.7 real**, código 0, 1,6 s; teste concorrente observou duas conexões esperando o lock e conferiu um único registro de retirada. Sem mocks, SQLite ou servidor externo. Limpeza de fixtures restrita ao banco teste marcado concluiu.

Etapa 4 em verificação: suíte final **12/12 integração PostgreSQL real**, código 0, 1,5 s. Inclui guardas negativas e preservação de pedido elegível com evento/produto pausados. `db:local` repetido e `db:status` passaram, reutilizando cluster/bancos sem apagar dados. `npm run typecheck` e `npm test` **19/19** passaram em sequência. Criado `docs/NUCLEO_SERVIDOR.md` com setup, modelo, fontes oficiais, fronteira sem autenticação e limites; nenhuma UI alterada.

Build isolado aprovado (código 0), sem novas rotas/API/Server Actions. README/AGENTS do checkout e README/plano/backlog de ambição atualizados para reconhecer DEMO completo, banco interno e dependências separadas de autenticação/estoque/QR/Pix; nenhuma validação com usuários foi marcada como realizada.

Etapa final encerrada: 34/34 regressões em navegador, ciclo db:stop/db:local/db:check e verificações de links/exclusões/Git aprovados. Resultados consolidados no estado final acima. Erros de preparação (extração/pipe/arquivo de ambiente ainda não gerado) foram resolvidos e registrados, sem apagar bancos existentes. Avisos NO_COLOR/FORCE_COLOR, LF/CRLF e LCP da logo preexistente não bloquearam checks. Sem pendência de teste PostgreSQL neste incremento; autenticação/estoque/integração continuam marcos distintos.

## Incremento atual — pedido e balcão demonstrativos

Autorizado por Tales em 10/12/2026. **Concluído e verificado.** Esta seção prevalece sobre o histórico abaixo.

### Resultado e próxima retomada

- Entregue fluxo local completo: cardápio → revisão → criação de pedido DEMO com snapshot → pagamento simulado → conferência/retirada integral simulada. Histórico, novos pedidos, validação de dados, reinício seletivo e sincronização entre abas.
- Branch atual: `codex/pedido-balcao-demo`, base `ad94a6c`. Sem commit, push, merge, deploy, novas dependências ou serviços contratados.
- Verificações finais reais: `npm run typecheck` código 0; `npm test` **19/19**, código 0; `npm run test:e2e` **34/34**, código 0, 2,7 min; `NOPIQUE_VERIFY_BUILD=1 npm run build` código 0. Executados sem build/typecheck concorrentes. Capturas desktop/320 px inspecionadas, sem rolagem horizontal.
- Rotas: `/` e `/f/festa-do-campus` preservadas; `/f/festa-do-campus/pedido` recupera o pedido atual/histórico; `/f/festa-do-campus/pedido/[codigo]` abre pedido específico; `/balcao/festa-do-campus` lista/busca/confere os pedidos DEMO.
- Porta 3000 foi conferida livre por HTTP. Servidor local iniciado por este chat em `http://127.0.0.1:3000` para revisão, sessão de comando **56477**, sem encerrar processo alheio. Antes de iniciar outro, confira HTTP/processos. Ctrl+C nessa sessão encerra somente o servidor criado aqui.
- Próximo passo exato: Tales abrir o cardápio, criar pedido, simular pagamento e conferir/retirar no balcão; usar duas abas da mesma origem/perfil para observar a atualização. Registrar feedback antes de ampliar o escopo. Não há pendência técnica conhecida deste incremento. Ao receber “continue”, ler esta seção, conferir branch, `git status` e arquivos reais; não recriar ambiente ou apagar trabalho.
- Pendências de produto: revisão com organizador/usuários e celulares físicos; identidade comercial final. Fundamentos reais (servidor/banco/autorização, transações, reconciliação, concorrência e pagamento) ficam para próximo marco autorizado. Persistência local é editável e não garante retirada única em produção nem exclusão mútua entre atendentes.

### Sequência e registros da execução

- Checkout conferido: `C:\Users\tales\OneDrive\Desktop\TA-01`; remoto `https://github.com/Talao-crypto/TA-01.git`; base `main`, commit `ad94a6c`.
- Alteração anterior preservada: `next-env.d.ts` aponta para `.next/dev/types`. Não reverter, fazer stash ou sobrescrever automaticamente.
- Lidos AGENTS, README, checkpoint, identidade visual e planejamento. Inspecionados menu, controles, regras e configuração de testes. Preservar landing `/`, cardápio `/f/festa-do-campus`, logos, carrossel NoPique primeiro, anúncios locais, animações e Voltar ao início.
- Sem evidência de outra edição concorrente de código; chat de acompanhamento delegou este incremento. Não editar planejamento/identidade alheios.

Sequência pequena:

1. **Concluída:** branch a partir de main preservando alterações, configuração/servidor e guias locais conferidos.
2. **Concluída:** modelo e persistência local compartilhada, validação/transições e testes de regras; sem dependências novas.
3. **Concluída:** criação com snapshot, bloqueio de repetição da tentativa, acompanhamento e recuperação; gravação confirmada antes de liberar carrinho.
4. **Concluída:** balcão aberto, busca/filtros, conferência integral, horários, sincronização entre abas e reinício separado.
5. **Concluída:** regras, 34 jornadas, inspeção visual, tipos e build isolado aprovados; README, prévias e fontes documentados.

Escopo: demonstração fictícia, sem backend, autenticação, Pix, estoque real ou QR de autorização. Persistência local não oferece segurança, exclusão mútua, idempotência distribuída ou retirada única real. Pausa/indisponibilidade bloqueiam novas simulações, preservando pedidos anteriores. Reinício deve afetar somente dados desta demonstração.

Referência: site público Skipow consultado apenas para simplicidade da jornada; separa compra/equipe. Repositório candidato `ibrahimfcmneto/lovable-skipow`, snapshot informado `03a2d1bc133a0bf7d2429b7c78451ded055b2da2`, não comprovado como fonte oficial/atual. Nenhum código/arte de terceiros será copiado; sem clone/instalação/conexão a serviços deles.

Etapa 1 concluída: criada `codex/pedido-balcao-demo`, preservando `next-env.d.ts`. Configuração aceita servidor existente por PLAYWRIGHT_BASE_URL e build isolado por NOPIQUE_VERIFY_BUILD. Guias locais de páginas/layouts, componentes cliente/servidor e rotas dinâmicas consultados. Consulta de portas sem resultado foi inconclusiva (código 1); conferir por HTTP antes dos testes.

Etapa 2 **em andamento antes de editar**: modelo puro de pedidos com snapshots, transições e persistência em uma chave própria. Falhas/JSON inválido não apagam pedidos nem carrinho; criação repetida usa identificador estável da tentativa. Sem prometer exclusão mútua entre abas. Interface virá depois dos testes dessas regras.

Etapa 2 concluída: adicionados `lib/demo-orders.ts`, `lib/demo-order-storage.ts` e `tests/unit/demo-orders.test.ts`; script de testes inclui o novo arquivo. `npm test`: **19/19 aprovados**, código 0 (9 carrinho + 10 pedidos/persistência). Snapshot, estados, repetição, bloqueios, dados inválidos e reinício seletivo verificados. Nenhuma dependência instalada. Servidor 3000 não respondeu por HTTP; reavaliar antes das jornadas.

Etapas 3 e 4 **em andamento antes de editar**: hook de fonte compartilhada, navegação comprador/balcão, resumo com ação Criar pedido DEMO, detalhe/histórico e confirmação integral. Criação grava primeiro, só depois esvazia carrinho; falhas mantêm itens. Atualização por evento storage entre abas e evento local na mesma aba. Interface ainda não verificada.

Etapas 3/4 implementadas: hook `use-demo-orders`, componentes compartilhados, comprador em `/f/festa-do-campus/pedido` e `/pedido/[codigo]`, balcão aberto em `/balcao/festa-do-campus`, histórico, busca/filtros, conferência integral em dialog, horários e reinício seletivo. Menu preserva revisão anterior e acrescenta Criar pedido DEMO, confirmação de gravação antes de esvaziar carrinho, bloqueio síncrono de clique repetido e navegação. CSS novo isolado em `app/order-demo.css`; landing/artes/carrossel não alterados.

Etapa 5 **em andamento antes de editar testes**: `npm run typecheck` concluído com código 0. Preparar jornadas completas, falhas de storage, recarga/sincronização e visual 320 px. Testes anteriores do resumo devem continuar funcionando, pois só a ação nova cria pedido persistido. Next typegen regenerou automaticamente next-env para tipos padrão; alteração anterior era gerada pelo Next dev, sem reversão manual. Ao encerrar, conferir a referência gerada junto ao modo de verificação usado. Próximo passo exato: executar testes de navegador novos e existentes, corrigir problemas observados e registrar resultados. Sem commit, push, merge, deploy ou gastos.

Primeira execução de novas jornadas: 8/10 aprovadas (incluindo fluxo completo entre abas desktop/320 px, clique repetido, recarga, snapshots e falhas de gravação). Duas falhas do teste de reinício: seletor genérico `role=alert` encontrou também anunciador de rotas do Next, sem falha funcional evidenciada. **Antes de editar:** restringir teste ao alerta de dados inválidos, ampliar reinício entre abas, refinar título profissional do balcão e foco de conferência. Guias locais do aviso scroll-behavior consultados; declarar atributo HTML correspondente e carregamento imediato só na logo nova acima da dobra. Capturas desktop inspecionadas; inspeção mobile em andamento. Repetir conjunto completo novo e regressões depois.

Ajustes salvos e suíte completa iniciada (sessão 20571). Capturas do comprador/balcão/conferência em 320 px inspecionadas: sem rolagem horizontal/corte de textos; dialog rola internamente e exige conferir itens antes da ação final. README atualizado com rotas, passo a passo, reinício e limitações. Criado `docs/REFERENCIAS_PROTOTIPO.md`, distinguindo site público e repositório candidato não comprovado. Sem alterações em artes, landing ou carrossel. Próximo passo exato: aguardar suíte completa, inspecionar resultados/capturas atualizadas e então executar tipos, regras e build isolado em sequência. Não declarar final antes desses resultados.

Suíte completa encerrada: **34/34 jornadas aprovadas**, código 0, 2,7 min, Edge headless desktop/mobile; fluxo completo novo usa 320 px no projeto mobile. Inclui sincronização de criação/pagamento/retirada/reinício, preservação do carrinho em falhas e todas as 24 regressões anteriores. `git diff --check` passou; avisos LF/CRLF existentes e LCP da logo no menu antigo não impediram os testes. **Etapa final em andamento antes de executar:** salvar prévias próprias sem substituir artes existentes; executar tipos, regras e build isolado em sequência; atualizar documentação com resultados reais e conferir estado Git. Não reinstalar dependências nem encerrar servidor alheio.

Etapa final: prévias próprias salvas em `docs/previews/nopique-pedido-{comprador,balcao}-{desktop,320}-v1.png`; capturas do balcão atualizadas inspecionadas. `npm run typecheck` final código 0, seguido de `npm test` final **19/19**, código 0. Próximo comando exato: `$env:NOPIQUE_VERIFY_BUILD='1'; npm run build` em sessão separada, sem servidor/typecheck concorrente nessa saída. Depois consolidar documentação e conferir branch/Git; build ainda não aprovado nesta etapa.

Build isolado final concluído com código 0: rotas `/`, cardápio e pedido atual pré-renderizadas; balcão e pedido por código renderizados sob demanda (somente páginas Next, sem backend de negócio). Sem falha de tipos ou build. Verificado por `git diff --name-only`: artes públicas, landing, carrossel e seus estilos preservados. **Antes do encerramento:** conferir HTTP na porta 3000 e iniciar servidor local para revisão somente se estiver livre, sem encerrar processos do usuário; Next deve regenerar next-env para o modo dev naturalmente. Consolidar status final e links, sem novo código funcional.

### Arquivos deste incremento

- Alterados: `components/event-menu.tsx` (integração preservando carrossel/anúncios), `app/layout.tsx` (CSS novo e atributo de rolagem recomendado pelo Next), `package.json` (incluir testes de pedidos), `README.md`, `AGENTS.md` (contexto atual) e este checkpoint.
- Novos: `lib/demo-orders.ts`, `lib/demo-order-storage.ts`; `components/use-demo-orders.ts`, `demo-order-ui.tsx`, `buyer-demo-order.tsx`, `counter-demo.tsx`; rotas `app/f/festa-do-campus/pedido/page.tsx`, `pedido/[codigo]/page.tsx`, `app/balcao/festa-do-campus/page.tsx`; `app/order-demo.css`; `tests/unit/demo-orders.test.ts`, `tests/browser/orders.spec.ts`; `docs/REFERENCIAS_PROTOTIPO.md` e quatro prévias `docs/previews/nopique-pedido-*-v1.png`.
- `next-env.d.ts` era alteração gerada existente. Next alternou os imports durante typegen/build isolado/dev; servidor final regenera o modo dev, preservando o estado original por geração natural, sem reversão manual. `tsconfig.json` e lockfile não tiveram alteração neste incremento.
- Verificações de preservação: nenhuma mudança em `public/`, `components/event-carousel.tsx`, `components/brand-home.tsx`, `app/page.tsx`, `app/brand-home.css`, `app/visual-refresh.css`, no planejamento de ambição ou nas artes dos outros chats.
- Erro de testes tratado: seletor de alerta genérico incluía anunciador do Next; filtrado pelo texto do erro. Suíte completa posterior 34/34, sem pendências. Avisos ambientais NO_COLOR/FORCE_COLOR, LF/CRLF e LCP da logo já existente no cardápio não bloquearam os checks.
- Conferência final após iniciar servidor: cardápio, pedido atual e balcão responderam HTTP 200. Links locais do README, AGENTS, checkpoint e referências conferidos; `git diff --check` código 0. Branch permanece `codex/pedido-balcao-demo`; `next-env.d.ts` voltou naturalmente aos dois imports `.next/dev/types`, como no início. Apenas a sessão 56477 criada aqui foi deixada rodando; nenhuma execução de pagamento/pedido real.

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
