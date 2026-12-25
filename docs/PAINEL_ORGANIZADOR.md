# Painel do organizador

## Checkpoint da frente de interface

Interface implementada e verificada no fechamento coordenado: **8/8 jornadas do painel**, dentro das **20/20 integradas**, com tipos/build aprovados. A visão de reservas acrescentada pelo coordenador usa API autorizada e não mostra dados privados de comprador. Arquivos da frente: `app/equipe/operacao/`, `tests/staff-browser/operations.spec.ts` e links/nota em `app/equipe/page.tsx`. Login, conta local e trabalhos anteriores preservados. Sem commit ou dependências novas.

Contrato combinado com a frente de servidor: GET `/api/equipe/operacao` com organização/evento/balcão na query; PATCH no mesmo endereço com `{scope,action,...fields}`. Resposta direta `CatalogSnapshot`; erros `{error,code}`. A sessão e o vínculo são verificados no servidor; o cliente só apresenta os contextos devolvidos pela sessão.

Escopo: escolher contexto autorizado; editar evento, balcão e pausa; editar/criar produtos, preço em centavos e quantidade total. Versões evitam sobrescrever edição concorrente; erro preserva campos e oferece recarga explícita. Apenas contextos de organizador entram no painel; atendente recebe aviso e volta à área da equipe. A API confirma essa restrição independentemente da interface. Cobrança Pix, entrega e gestão financeira não fazem parte destes formulários.

Entrada de preço aceita `10,07` ou `10.07`, convertidos por partes inteiras para 1007 centavos, sem parseFloat ou arredondamento; separador de milhar é recusado. Limites alinhados ao contrato: nome120, descrição300, localização200, preço até1.000.000 centavos e estoque até1.000.000 unidades. Estoque mínimo considera reservado+vendido; servidor volta a validar essa regra em transação.

Formulários usam chaves de versão: somente uma resposta confirmada remonta a versão alterada, enquanto erro mantém os valores digitados. Escritas simultâneas da mesma tela são bloqueadas por ref e estado de salvamento. Não há repetição automática de operações. Mudar/recarregar o contexto exige ação explícita e avisa que campos não salvos serão substituídos.

Três testes de navegador foram adicionados à configuração existente de equipe, para rodar nos perfis desktop e320px: preço/estoque/criação/pausa com persistência real; conflito de versão com campos preservados/recarga; negação de painel/API a atendente. Criam fixturesUUID/contas aleatórias exclusivamente em nopique_test guardado, limpando só seus dados ao final. Não usam nem alteram a conta X; capturas apenas após autenticação, sem senha/token.

O coordenador executou as três jornadas originais nos dois perfis: **6/6 aprovadas**, dentro de16/16 da suíte de equipe naquele checkpoint. A revisão estática posterior identificou três melhorias: preservar rascunhos de outros formulários quando uma resposta traz versão nova deles, limitar espera de PATCH e manter foco após remontar o formulário salvo.

Correções implementadas para a rodada final: respostas de produto atualizam somente o produto salvo, evento atualiza só evento, criação acrescenta apenas produtos novos; outras versões/base e rascunhos permanecem até recarga explícita. PATCH tem timeout20s, resultado incerto explicado e nenhum reenvio automático. O feedback recebe foco programático depois de renderizar, com contorno visível. Uma quarta jornada (dois perfis) cobre rascunhos A/B, alteração concorrente B, salvamento A sem perda de B, conflito de B preservando campos, recarga explícita e foco no resultado. Esses últimos ajustes ainda aguardam a rodada final; não reutilizar o6/6 anterior como aprovação do estado posterior.

Build/tipos, migrações, suites gerais e inspeção de capturas pertencem ao coordenador; esta frente não iniciou servidor nem executou compile/testes em paralelo. Sem alterações nos componentes separados de reservas.
