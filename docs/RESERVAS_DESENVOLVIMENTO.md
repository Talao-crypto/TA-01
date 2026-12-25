# Reservas no servidor — desenvolvimento

**Implementação desta frente concluída; testes PostgreSQL dedicados aprovados.** Contrato: catálogo 003 e estoque `product_inventory`; migração 004 separa pedidos pendentes do comprador do núcleo interno legado. A separação impede que endpoints públicos aceitem o contexto/actor UUID de fixtures ou convertam pagamentos simulados do núcleo em autorização real. Não há importação de pedidos do localStorage.

GET inicializa sessão privada do comprador, POST exige essa sessão, origem e preços/versões revisados. Reservas duram dez minutos no relógio do banco; expiração é transacional em leitura/criação. Nenhum pagamento ou autorização de retirada é exposto. O coordenador aplica as migrações no desenvolvimento; esta frente só migrou o banco guardado de teste.

Arquivos desta frente: migração 004, `server/checkout-reservations.ts`, `/api/operacao/pedidos`, teste PostgreSQL próprio e este registro. Sem alteração de UI, tipos/build gerais, seed, migrações anteriores ou credenciais.

## API e recuperação

- `GET /api/operacao/pedidos?slug=festa-do-campus`: `{orders,paymentAvailable:false}`. Somente os 50 pedidos mais recentes do comprador atual, sem dados de outros compradores. Cria cookie apenas quando ausente, inválido ou expirado.
- `POST /api/operacao/pedidos`: `{slug,creationKey,items:[{productId,quantity,expectedUnitPriceCents,expectedVersion}]}`; retorna `{order}`. A origem deve corresponder exatamente à configuração do servidor e o corpo JSON não pode ultrapassar 12 KB. A sessão precisa ter sido inicializada por GET. Erros têm `{error,code}` e não incluem detalhes SQL.
- DTO em `lib/checkout-contract.ts`: pedido com `id`, `code`, `creationKey`, `status` (`reserved`/`expired`), `totalCents`, datas e snapshots de itens. `creationKey` identifica uma tentativa, mas não autoriza consulta; a autorização é o cookie privado. Nenhum token ou buyer ID aparece no DTO.
- Cookie aleatório de 32 bytes, HttpOnly, SameSite=Lax, Secure quando HTTPS, limitado ao caminho da API e válido por sete dias. O banco guarda somente hash do token. Apagar os cookies perde a recuperação nessa versão; o código TEST não substitui a sessão nem autoriza entrega.
- Após timeout, GET permite localizar a tentativa pela creationKey; repetir o POST com o mesmo conteúdo retorna o mesmo pedido, inclusive depois da expiração, sem reservar novamente. Reutilizar a chave para outro conteúdo é conflito.

## Estoque e limites

Evento é bloqueado antes de inventário ordenado e produtos, na mesma ordem da edição de catálogo. Isso serializa criação/expiração no evento e impede a disputa da última unidade. Os preços vêm do banco e precisam corresponder ao preço/versão revisados pelo comprador; os totais são inteiros em centavos. Snapshot não muda ao editar catálogo depois.

Reservas vencidas são liberadas uma única vez, mediante transação em GET/criação. Não existe worker periódico nesta etapa; a próxima consulta processa vencimentos. A expiração usa somente pedidos pendentes da tabela nova; não altera pedidos pagos ou legados. Pausa impede novos pedidos e mantém os anteriores consultáveis. Limites: dez produtos por pedido, dez unidades por produto e três reservas ativas por sessão. Esses limites não substituem controle de abuso por origem/infraestrutura antes de uma publicação.

## Verificação executada

`npm run db:compile` passou. Em seguida, `node scripts/runtime-node.mjs --env-file=.env.database.local --conditions=react-server --test .server-build/tests/integration/reservations.test.js`: **6/6 casos aprovados**, código 0, PostgreSQL real guardado, sem mocks, falhas ou pulos; duração aproximada de 1 s da rodada final. Verificados token/hash e recuperação, idempotência concorrente e conflito, disputa da última unidade, expiração e liberação única, preço/pausa/disponibilidade/quantidades, isolamento de compradores, snapshots e limite de reservas.

A primeira execução teve os seis casos aprovados, mas seu hook de limpeza falhou por ordem de exclusão de FKs. O hook foi corrigido para remover pedidos da fixture antes da organização; o UUID de organização/pedidos dessa execução foi removido explicitamente após a guarda de banco. A segunda execução completou a limpeza e terminou código 0. A migração 004 foi congelada antes da primeira aplicação; nenhuma migração aplicada foi editada.

Tipos/build, testes HTTP/Origin/cookies e jornadas de navegador serão consolidados pelo coordenador. Não foram executados nesta frente. Esta entrega não cria cobrança, pagamento simulado público, QR de retirada ou entrega. Provedor, conta recebedora, reconciliação, pagamento tardio, devolução e ensaio operacional continuam dependências futuras.
