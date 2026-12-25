# Núcleo interno PostgreSQL — fundação de desenvolvimento

13 de dezembro de 2026. Esta camada **não está conectada às telas**. A apresentação, o cardápio e o pedido/balcão DEMO continuam usando dados fictícios locais. Nenhum endpoint, Server Action, autenticação, Pix, estoque ou QR de autorização foi adicionado.

Atualização de 19/12: identidade/sessões e autorização da equipe foram acrescentadas separadamente em [ACESSO_EQUIPE](ACESSO_EQUIPE.md), com migração incremental 002 e rotas de acesso/contexto. A descrição acima registra o escopo original de 13/12; o núcleo de **pedidos** continua sem endpoint de negócio ou integração com as telas. O comprador permanece sem cadastro; Pix/estoque/QR continuam pendentes.

## Escolha técnica

Next.js/TypeScript preservados. Acesso direto por `pg 8.23.1`, tipos `@types/pg 8.23.1` e marcador `server-only 0.0.1`, com versões exatas e lockfile. SQL explícito permite revisar locks, transações e restrições sem introduzir ORM. O módulo `server/` é exclusivamente interno; o marcador impede importação acidental em componentes cliente do Next.

PostgreSQL local verificado: **18.7**, binários EDB para Windows x64, sem instalador ou serviço Windows. O runtime/dados ficam em `%USERPROFILE%\.cache\nopique-postgres-18.7`, fora do repositório e do OneDrive do projeto. Processo limitado a `127.0.0.1:55432`, com autenticação SCRAM e senha aleatória. Não usa servidor de produção nem modifica PATH/configuração global.

Fontes consultadas: [transações no mesmo client](https://node-postgres.com/features/transactions), [consultas parametrizadas](https://node-postgres.com/features/queries), [compatibilidade do driver](https://node-postgres.com/), [UPDATE/RETURNING](https://www.postgresql.org/docs/18/sql-update.html), [locks](https://www.postgresql.org/docs/18/explicit-locking.html) e [restrições/FKs](https://www.postgresql.org/docs/18/ddl-constraints.html). Os [binários ZIP](https://www.postgresql.org/download/windows/) são indicados pelo próprio PostgreSQL e fornecidos pela [EDB](https://www.enterprisedb.com/download-postgresql-binaries).

O ZIP fixado é `postgresql-18.7-4-windows-x64-binaries.zip`; SHA256 publicado: `c9bf7cec5fc3943bd89a3212db22d23394b1b14fa021432395bd1cbd05e77347`. O auxiliar verifica o checksum antes de extrair. Download aproximado de 390 MB, mais espaço para extração/dados. A versão 18 suportada foi fixada para reprodução desta etapa; não é uma decisão de hospedagem/produção.

## Preparar e executar no Windows

Requer Node/npm do projeto, rede para o primeiro download, `tar.exe` nativo do Windows atual e espaço em disco. Não exige Docker, instalação global, conta externa ou serviço Windows.

```powershell
cd C:\Users\tales\OneDrive\Desktop\TA-01
npm ci
npm run db:local
npm run db:migrate
npm run db:seed
npm run db:check
npm run test:integration
```

No ambiente já preparado, não reinstale dependências: comece por `npm run db:local`. A preparação pode ser repetida: reutiliza somente o cluster identificado pelo marcador NoPique e não apaga/recria bancos. Se houver configuração/dados sem o marcador esperado, interrompe para preservá-los. Porta ocupada não é motivo para encerrar outro processo automaticamente.

`db:local` cria `nopique_dev` e `nopique_test` separados e gera `.env.database.local` com credenciais aleatórias. O arquivo é ignorado pelo Git; não imprimir, anexar ou compartilhar. `.env.example` tem apenas exemplos fictícios. As variáveis são de servidor, nunca `NEXT_PUBLIC`. Os scripts Node carregam esse arquivo especificamente; ele não importa dados do navegador nem altera a configuração global do usuário.

```powershell
npm run db:status
npm run db:stop
```

O encerramento usa somente o diretório de dados com marcador NoPique, não serviços PostgreSQL existentes. Dados permanecem no cache. Não há comando de apagar banco, DROP ou TRUNCATE nesta entrega. Para retomar depois de encerrar, `npm run db:local`.

Se usar outro PostgreSQL local já preparado, preencha o arquivo privado a partir do exemplo, com bancos de nomes `nopique_dev`/`nopique_test`. A camada recusa hosts remotos, nomes diferentes ou parâmetros adicionais de URL. Antes de usar testes, o banco **exclusivo de teste**, criado para este projeto, precisa do marcador:

```sql
-- Executar somente no banco nopique_test dedicado, nunca em um banco existente de outra finalidade.
CREATE TABLE public.nopique_test_guard (project text PRIMARY KEY);
INSERT INTO public.nopique_test_guard VALUES ('nopique-integration-only');
```

O auxiliar portátil cria esse marcador apenas quando ele próprio cria o banco teste. Não marca automaticamente um banco existente. `NOPIQUE_ALLOW_TEST_CLEANUP=1` é o opt-in para remover somente UUIDs de fixtures criadas pela execução; não autoriza reset geral. Sem banco real, marcador ou opt-in, a integração **falha**, não é pulada nem substituída por mock/SQLite.

Para migrar/semear o banco de teste manualmente:

```powershell
npm run db:migrate -- --test
npm run db:seed -- --test
```

A suíte também aplica migrações/seed de teste. Use os scripts a partir da raiz do checkout. A condição Node `react-server` nesses comandos permite importar módulos marcados `server-only` em processo confiável de CLI/teste; não cria uma rota nem uma autenticação.

## Modelo e invariantes

| Tabela | Finalidade e restrições |
| --- | --- |
| organizations | Organização fictícia; PK UUID |
| events | Evento associado à organização; pausa de novas criações |
| counters | Balcão vinculado ao mesmo evento/organização por FK composta |
| products | Oferta por evento/organização; disponibilidade e preço inteiro em centavos |
| orders | Pedido integral de um balcão; chave de criação idempotente no contexto; código público não é credencial |
| order_items | Nome/preço/quantidade congelados no pedido; FKs de produto/pedido no mesmo contexto; subtotal calculado pelo PostgreSQL |
| pickups | PK por pedido, chave de operação única por organização/evento, ator de fixture e horário do servidor |
| schema_migrations | Versão/checksum; migração repetida é ignorada e migração já aplicada alterada é recusada |

Todos os IDs de contexto são obrigatórios. Quantidade positiva inteira de até 10 por item e até 10 produtos por pedido são limites técnicos de desenvolvimento, sujeitos ao piloto. Preços e totais usam inteiros, com limites no banco/servidor. Restrições diferidas no COMMIT conferem itens, soma e correspondência entre atendimento retirado e exatamente um registro de retirada. Alterações de itens bloqueiam o cabeçalho para serializar essas verificações; mover um item para outro pedido/contexto é recusado.

Estados separados: financeiro `pending`/`simulated_confirmed`; atendimento `awaiting_payment`/`available`/`collected`. `payment_mode` aceita somente `simulation`. Estado elegível exige horário de pagamento simulado e consistência entre os domínios. Outros estados de pagamentos/devoluções serão migrações futuras, depois do desenho financeiro.

O seed é transacional e usa IDs fictícios fixos e `ON CONFLICT DO NOTHING`: uma organização, um evento, Balcão 01, quatro produtos e dois pedidos internos (pendente e elegível com pagamento explicitamente simulado). Repetir não altera preços locais, não reabre retiradas nem reconfirma pagamentos. Não são dados de compradores. A preparação de elegibilidade ocorre só no seed/fixtures SQL, sem botão/endpoint de pagamento no núcleo.

## Operações internas

`server/orders.ts` exporta criar/consultar pedido e registrar/consultar retirada. Usa contexto interno com organização/evento/balcão/ator e consultas parametrizadas. **Esse contexto é fixture confiável de testes, não uma identidade autenticada.** Nunca aceitar esses campos do comprador como autorização. Nenhuma rota `app/api`, Server Action ou importação do núcleo por componentes foi criada. A conta local do banco é de desenvolvimento; privilégios mínimos e identidade/sessões da equipe ainda precisam ser implementados antes da exposição ao navegador.

- Criar: valida IDs/quantidades, confere evento/balcão/produtos, lê preços no banco e calcula o total, descartando preços/total extras do chamador. Guarda snapshots. Chave de criação repetida com o mesmo conteúdo retorna o pedido anterior; com outro conteúdo é recusada. Evento/catalogo são bloqueados para leitura durante a criação, sem implementar reserva/estoque.
- Consultar: exige o mesmo contexto de organização/evento/balcão. Código público não libera acesso nem substitui credencial/recuperação segura futura.
- Retirar: na mesma transação/client, executa `UPDATE ... WHERE financial_status='simulated_confirmed' AND service_status='available' ... RETURNING`, seguido do registro de retirada. Locks/reavaliação de predicado e PK por pedido deixam somente uma transação registrar. Falha no INSERT/COMMIT reverte a mudança de atendimento.
- Repetir/consultar após perder resposta: devolve o registro persistido com a mesma operação/ator/horário, e `newlyRecorded=false`. Uma tentativa posterior de outro ator também retorna o registro existente, sem novo registro. Não usar isso como autorização de outra entrega física; procedimento operacional e integração autenticada ainda faltam.
- Pausar novas criações ou indisponibilizar produto preserva pedidos anteriores e sua elegibilidade. Nenhum pagamento, estoque ou reserva real foi implementado.

## Verificação e limites

A suíte `tests/integration/postgres.test.ts` usa PostgreSQL real, com transações/conexões independentes. O ensaio concorrente segura um lock, observa duas conexões esperando e libera ambas; verifica exatamente um registro persistido para todos os itens. A recuperação de resposta é um cenário lógico de repetição/consulta após o primeiro COMMIT; não é um ensaio de falha de rede HTTP.

Casos: migração/seed repetíveis, preços adulterados, snapshots, criação repetida/concorrente, pausa/indisponibilidade, quantidades inválidas, pendente bloqueado, retirada concorrente, repetição/consulta, contextos errados, restrições/FKs/totais, rollback por operação reutilizada, proteção de alvo/opt-in e preservação de pedido elegível. A limpeza remove apenas UUIDs de organizações de fixtures criadas pela execução, após confirmar novamente nome/marcador/opt-in de teste. Seed e dados não relacionados são preservados.

Resultados reais deste incremento ficam no [checkpoint](CONTINUIDADE.md). A UI DEMO não foi migrada para PostgreSQL; não existe login, autorização por organização/função, recuperação segura do comprador, estoque/reservas/expiração, QR de retirada, Pix, webhook ou reconciliação. A sequência técnica é identidade/sessões e autorização da equipe → integração de pedidos com servidor e estoque → credencial/QR de retirada e Pix conforme dependências. Esta base não significa prontidão para dinheiro real.
