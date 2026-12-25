# Rodada de regressão — PostgreSQL e equipe

## Resultado final — 19/12/2026

**Rodada concluída, sem falhas.** As duas suítes foram executadas em sequência sobre o estado atual do checkout, sem usar resultados históricos como aprovação. Nenhuma correção de produto, fixture ou teste necessária; somente este documento foi editado manualmente nesta frente.

| Verificação | Resultado real |
| --- | --- |
| `npm run db:status` | PostgreSQL portátil existente ativo em `127.0.0.1:55432`; cluster preservado |
| `npm run test:integration` | **23/23 aprovados**, código **0**, PostgreSQL **18.7 real**, 14,9s na fase de testes; sem falhas/pulados |
| `npm run test:staff:e2e` | **6/6 aprovadas**, código **0**, Edge headless, **40,7s**; desktop1440 e mobile320px |
| Encerramento | Porta **3101 sem listener** após o teste; porta **3000 continua com listener**, sem encerrar/reiniciar o processo do coordenador |
| Git | Branch `codex/equipe-e-pagina-comercial`, HEAD `5531640`, preservados; nenhum commit/push/merge/stash/reset ou nova branch |

Browser conferiu login/logout, recarga, persistência do cookie, contexto próprio e negação de contexto cruzado/anônimo, CSRF/origem, callback externo/cadastro bloqueados, erro genérico, revogação imediata, teclado/foco, reduced-motion e largura320px. Integração conferiu também concorrência da retirada e restrições do banco, expiração/revogação de sessão, identidade/vínculo desativados, throttle persistido e provisionamento/revogação por CLI. Todas as identidades de teste eram fictícias/temporárias; nenhuma conta real ou padrão foi criada.

Comandos reproduzíveis no checkout TA-01, em sequência:

```powershell
npm run test:integration
$env:PLAYWRIGHT_EXECUTABLE_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
npm run test:staff:e2e
```

O script de browser iniciou/encerrou somente seu próprio Next em3101, saída `.next-auth-test`, banco `nopique_test` guardado. Previews explícitos da equipe foram regenerados pelo teste existente; traces/vídeos permaneceram desativados. Houve somente os avisos de ambiente `NO_COLOR`/`FORCE_COLOR`, sem falha. `next-env.d.ts` foi regenerado pelo Next para a saída de teste e foi preservado, sem reversão manual; `tsconfig.json` já estava modificado antes desta rodada. Nenhum valor de credencial foi impresso.

Próximo passo do coordenador: concluir a revisão do comprador e executar `npm run typecheck`, regras/jornadas gerais e build isolado em sequência conforme README, consolidando esta evidência no checkpoint principal. Tipos/build e a experiência do comprador não foram verificados nesta frente. Estes resultados não integram pedidos DEMO ao banco nem liberam dinheiro real. Servidor3000/sessão98630 preservado; todo trabalho atual continua sem commit.

## Histórico desta execução

## Checkpoint inicial — 19/12/2026

Autorização: executar `npm run test:integration` e depois `npm run test:staff:e2e`, em sequência, enquanto o chat coordenador organiza o fluxo do comprador. Este documento é o único arquivo editado manualmente nesta frente. Não alterar produto, auth, regras, banco, README ou checkpoint geral. Em caso de falha de produto, registrar evidência e aguardar coordenação; somente fixture/teste comprovadamente incorreto pode ser corrigido nesta frente.

Estado conferido: branch compartilhada `codex/equipe-e-pagina-comercial`, HEAD `5531640`. Há alterações anteriores e arquivos novos ainda sem commit, inclusive auth, landing e microinterações; tudo preservado. AGENTS/README/checkpoint e scripts reais lidos. PostgreSQL portátil existente está ativo em `127.0.0.1:55432`. Porta 3101 livre antes de iniciar. Servidor 3000/sessão 98630 pertence ao coordenador e não será encerrado/reiniciado. Nenhum build/typecheck, branch, commit/push/deploy ou conta real/padrão nesta tarefa.

Proteções mantidas: banco local `nopique_test` separado, marcador e opt-in exigidos; limpeza somente de fixtures da execução. Credenciais/segredos permanecem em ambiente/arquivos ignorados, sem valores impressos. Browser de equipe usa servidor próprio 3101 e saída `.next-auth-test`, com traces/vídeos desativados e contas fictícias temporárias. O teste existente gera prévias explícitas de equipe antes de preencher a senha ou após login; não são mudanças de produto feitas por esta frente. Next pode regenerar next-env; não revertê-lo manualmente.

Plano curto: (1) integração PostgreSQL real; (2) registrar resultado e iniciar browser apenas após encerrar a primeira suíte; (3) confirmar término do servidor próprio e consolidar resultados/falhas/próximos passos. Histórico 23/6 anterior não será usado como resultado desta rodada.

Próximo comando exato: `npm run test:integration` no checkout TA-01.

## Etapa 1 — integração concluída

`npm run test:integration` terminou com código **0**, **23/23 aprovados**, 2 suítes, sem falhas ou testes pulados. Tempo da fase de testes: **14,9 segundos**. `db:compile` incluído no script também concluiu. PostgreSQL real informado pela execução: **18.7**.

Cobertura executada: 12 testes do núcleo (migração/seed repetíveis, preços/snapshots, idempotência, pausa/indisponibilidade, pendente bloqueado, duas confirmações concorrentes com uma retirada, repetição, contexto cruzado e restrições/rollback) e 11 de equipe/HTTP/CLI (sessão persistida, cookie/HTTPS, origem/CSRF/callback, função/contexto, identidade/vínculo/sessão revogados ou expirados, logout, throttle e provisionamento/revogação locais sem senha na saída).

Nenhuma correção de produto, fixture ou teste necessária. Não foram criadas contas reais/padrão nem alteradas regras. Próximo comando exato: `npm run test:staff:e2e` com `PLAYWRIGHT_EXECUTABLE_PATH` apontando para o Edge instalado. A primeira suíte já encerrou; browser será executado em sequência.
