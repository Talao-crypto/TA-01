# Operação conectada ao banco — desenvolvimento

Tales autorizou um avanço paralelo: gestão do organizador, catálogo e estoque no servidor, pedidos e reservas do comprador. Confirmou que ainda não definiu provedor de Pix/recebedor e pediu prosseguir sem cobrança real. Nenhum fornecedor ou serviço pago foi contratado.

## Como experimentar

1. Entre em `/equipe/login` com a conta local X já provisionada; abra a central em `/equipe/operacao`.
2. Edite nome do evento, balcão/localização, produtos, preços e disponibilidade. Configure explicitamente o estoque de teste para o canal digital; a migração inicia em zero e não inventa estoque físico.
3. Abra `/piloto/festa-do-campus`. Essa página lê o catálogo do banco. Monte o carrinho, revise e crie uma reserva de desenvolvimento.
4. Recarregue a página: o pedido é recuperado por cookie privado, sem login do comprador. Outro navegador não recebe seus pedidos.
5. No painel, consulte as reservas do contexto autorizado. Valores reservados não são pagamentos recebidos ou faturamento.

A experiência antiga `/f/festa-do-campus` permanece DEMO local, inclusive seu pagamento/retirada simulados. Ela não consulta este estoque e seus dados não são importados. Essa separação é temporária e explícita para preservar regressões e impedir que a simulação pareça dinheiro real.

## Implementação e fronteiras

- Migração 003: descrição, indicação alcoólica, versões, localização do balcão e inventário com restrições. Migração 004: sessões de comprador, pedidos/itens pendentes e reservas. Migração 005 corrige exclusivamente a cerveja fictícia original ainda não editada. Migrações aplicadas não foram reescritas. Seed repetido preserva configurações e estoque; novos produtos fictícios recebem inventário zero.
- API de organização valida sessão, identidade, vínculo e papel de organizador no servidor. Mutações rechecadas sob locks, origem/JSON limitados, preços inteiros, versão concorrente e estoque total nunca inferior a reservado+vendido. Atendente não recebe gestão.
- Reserva bloqueia evento e inventário em ordem consistente. Preço e versão revisados precisam corresponder ao servidor. Totais e snapshots são calculados no banco/servidor, sem aceitar total do navegador.
- Chave estável por tentativa devolve o mesmo pedido em repetição concorrente. A UI guarda somente a tentativa (não uma credencial) para reconciliar resposta perdida com o histórico do servidor ao recarregar.
- Cookie de comprador é HttpOnly/SameSite, Secure em HTTPS; somente hash fica no banco. Código visível não é autorização de acesso ou retirada. Não registrar tokens, sessões, senhas ou dados privados no Git/logs.
- Reservas duram dez minutos no relógio do banco. Expiração/liberação é transacional na próxima consulta/criação do comprador, não um worker periódico. Até três reservas ativas por sessão, dez produtos e dez unidades de cada por pedido; proteção contra abuso em uma implantação ainda exige infraestrutura.
- Gestão de reservas mostra os últimos 50 pedidos do contexto, itens, estados e totais previstos, sem identificador de comprador, token ou chave de tentativa. Não confirma pagamento nem entrega.
- Formulários preservam rascunhos e base de versão até recarga explícita. Salvamento de A não substitui uma edição local de B. Timeout não dispara reenvio automático nem afirma sucesso.

## O que não foi entregue

Não há Pix, cobrança, webhook, reconciliação, reembolso, confirmação de pagamento público, QR/scanner ou autorização de entrega neste fluxo conectado. O núcleo legado de retirada continua interno e não foi exposto usando um ator fictício. Integração financeira/retirada deve ligar as reservas ao estado pago, auditoria de equipe, expiração concorrente, pagamento tardio e devoluções antes de permitir operação real.

Perder cookies pode impedir a recuperação do comprador; ainda falta recuperação independente do dispositivo. Cancelamento antecipado, manutenção periódica de reservas/sessões, múltiplos slugs/eventos públicos, carga, operação offline e gestão de vendas externas não estão implementados. Nenhum piloto com público ou aparelhos físicos foi executado.

## Verificação

Fechamento aprovado: **40/40 testes PostgreSQL reais**, **20/20 jornadas integradas** em desktop/320 px, **60/60 regressões gerais**, **20/20 regras**, tipos e build isolado código0. Após a última melhoria de timeout/mensagem do comprador, os **6/6 casos conectados** foram repetidos e passaram; depois ocorreram as regressões gerais e build final. Os 19 manifests não referenciam arquivos privados e configurações privadas não apareceram nos estáticos. Nenhuma alteração de aplicação depois dos checks.

Primeira rodada: 37 testes de banco e 16 jornadas, antes da visão de reservas e das verificações adicionais. Revisão corrigiu rascunho simultâneo, foco e espera de rede. O cenário de resposta perdida salva no servidor, interrompe a resposta e recarrega: recupera o mesmo pedido sem duplicar reserva. Testes de integração usam banco guardado/contas fictícias temporárias e não alteram a conta X. Histórico de ajustes no [checkpoint](CONTINUIDADE.md).

Prévias inspecionadas: [gestão desktop](previews/nopique-operacao-desktop-v1.png), [gestão 320 px](previews/nopique-operacao-mobile-320-v1.png), [comprador desktop](previews/nopique-conectado-desktop-v1.png) e [comprador 320 px](previews/nopique-conectado-mobile-320-v1.png). São capturas das fixtures de teste, não de uma operação real. Sem ensaio com pessoas/aparelhos físicos.

Guias das frentes: [catálogo e visão de reservas](INCREMENTO_CATALOGO.md), [painel](PAINEL_ORGANIZADOR.md), [reservas e concorrência](RESERVAS_DESENVOLVIMENTO.md).
