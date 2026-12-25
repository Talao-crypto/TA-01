# Catálogo operacional e organização

Implementação e verificação direcionada concluídas, por solicitação de Tales para avançar o painel e conectar a operação ao banco. Frente exclusiva de catálogo: migração incremental 003, DTO compartilhado, serviço e endpoints. Trabalho anterior preservado, sem commit/branch/instalação/reinício de servidor. Não inclui pagamento, QR ou alteração do DEMO.

Contrato: `GET /api/operacao/catalogo?slug=festa-do-campus` retorna `CatalogSnapshot` diretamente. `GET /api/equipe/operacao?organizationId=…&eventId=…&counterId=…` e `PATCH /api/equipe/operacao` exigem organizador vinculado. PATCH recebe `{scope,action,...campos}` conforme `lib/operations-contract.ts`, retorna catálogo atualizado. Erros `{error,code}`, sem segredos e com cache desativado. Todos os valores monetários são centavos inteiros.

Estoque inicial zero, definido pelo organizador; restrições impedem total menor que reservado+vendido. Versões impedem sobrescrita de alterações concorrentes. Produto novo é adicionado por ação explícita, sem apagar produtos anteriores. Preço máximo 1.000.000 centavos, estoque máximo 1.000.000 unidades; nome até 120 caracteres, descrição 300, localização 200. Campos desconhecidos e tipos incorretos são rejeitados. Não é um sistema de aquisição de estoque ou controle de vendas externas.

Autorização: Better Auth verifica a sessão antes de adquirir o cliente transacional. Dentro da transação, a identidade, vínculo organizer e sessão persistida/expiração são conferidos e bloqueados com SHARE até o commit. Revogação/desativação/logout concorrentes não atravessam a mutação já autorizada; uma operação posterior reconsulta o banco. Ordem de locks coordenada com reservas: evento, inventário, produto. PATCH exige origem exata e application/json, corpo limitado por leitura streaming a 8 KB. Sem tokens/dados de compradores no DTO, sem mensagens SQL nos erros.

## Verificação direcionada

Com autorização do coordenador: `npm run db:compile`, seguido de `NOPIQUE_ALLOW_TEST_CLEANUP=1 node scripts/runtime-node.mjs --env-file=.env.database.local --conditions=react-server --test .server-build/tests/integration/catalog.test.js`.

**Código 0; 8/8 testes PostgreSQL reais aprovados**, sem falhas/pulados. Inclui: anônimo/atendente/contexto cruzado; criação/atualização com preço inteiro; duas atualizações concorrentes da mesma versão com um vencedor; estoque abaixo das reservas recusado pela função e pelo banco; pausa/balcão e versão obsoleta; campos inválidos/produto externo; origem/formato/tamanho/erros sanitizados; revogação com cookie válido. Fixtures fictícias isoladas foram limpas, cluster e banco preservados. Migração 003 aplicada apenas no banco de teste pela fixture e congelada; não reescrever esse arquivo.

Migração em desenvolvimento, testes HTTP/browser do conjunto, tipos/build e documentação geral ficam com o coordenador. Não foram executados nesta frente. API pública resolve somente o slug fictício festa-do-campus; publicação de múltiplos eventos por slug, trilha completa de auditoria do catálogo e controle de canais externos continuam futuros. Esta entrega não libera operação financeira ou dinheiro real.

## Visão de reservas para o organizador

Solicitação adicional do coordenador: `GET /api/equipe/reservas?organizationId=…&eventId=…&counterId=…`, autorizado por sessão/organizador/contexto dentro da transação. Reaproveita os helpers de autenticação exportados, sem alterar o comportamento anterior. Serviço em `server/operations-reservations.ts`, tipo `OperationsReservations` exportado.

Resposta direta `{orders,summary}`: somente os 50 pedidos mais recentes do contexto autorizado, com código de teste, estado, total em centavos, datas e snapshots dos itens. Não inclui comprador, cookie, token, chave de tentativa ou hash. Resumo contém contagens e soma dos pedidos ainda reservados **nessa lista**; não é faturamento nem pagamento confirmado.

O estado vencido usa o relógio do PostgreSQL em uma consulta única. Essa leitura não altera pedidos nem libera estoque: a manutenção idempotente de reservas permanece no checkout. Os três testes novos verificam autorização, DTO/snapshot e expiração sem mutação/revogação. **`db:compile` código 0 e 3/3 testes PostgreSQL reais aprovados**, sem falhas/pulados: `NOPIQUE_ALLOW_TEST_CLEANUP=1 node scripts/runtime-node.mjs --env-file=.env.database.local --conditions=react-server --test .server-build/tests/integration/operations-reservations.test.js`. A fixture aplicou a migração 005 já escrita e congelada pelo coordenador; nenhuma migração aplicada foi reescrita. Sem mudança de aplicação depois dos checks direcionados; regressão do conjunto/tipos/build ficam com o coordenador.
