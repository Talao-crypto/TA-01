# TA-01

## NoPique · protótipo local

O projeto tem uma apresentação comercial da **NoPique** na página inicial e uma experiência separada da **Festa do Campus**, com cardápio fictício, carrinho, pedido DEMO persistente e acompanhamento até a retirada simulada no balcão. A identidade usa roxo/lima, logo de fundo branco com contorno preto nas áreas claras e variante grafite no banner escuro.

Rotas: `/` apresenta a proposta, o fluxo, recursos, dúvidas e contato; `/f/festa-do-campus` abre o cardápio demonstrativo. O botão “Testar cardápio” conecta as duas páginas, e a logo do cabeçalho do cardápio volta à apresentação. O contato `contato@nopique.example` foi autorizado como exemplo; é fictício e deve ser substituído antes de divulgar o site comercialmente.

O acompanhamento fica em `/f/festa-do-campus/pedido` (pedido mais recente e histórico) ou `/f/festa-do-campus/pedido/DEMO-XXXXXXXX` (código específico). A área aberta do atendente fica em `/balcao/festa-do-campus`, também acessível pelo cardápio e pela tela do comprador.

O cardápio também possui um botão visível “Voltar ao início”, adaptado ao celular. As logos superiores compartilham a mesma animação ao passar o mouse ou focar por teclado, respeitando movimento reduzido. Voltar à apresentação não apaga o carrinho salvo neste navegador.

Prévias da apresentação e prompt da logo estão no [guia visual](docs/IDENTIDADE_VISUAL.md). O fluxo de pedido e balcão reaproveita essas artes e a identidade existente.

**Demonstração — sem cobrança real.** As telas ainda não usam banco, Pix, autenticação, estoque, reserva ou autorização de retirada real. Há uma fundação PostgreSQL interna separada, sem endpoint de negócio: calcula preços pelo catálogo do banco e verifica retirada integral transacional em testes. O protótipo não está pronto para dinheiro real.

### Fundação interna PostgreSQL

O incremento da branch `codex/nucleo-servidor` reúne a entrega DEMO de pedido/balcão e esta fundação interna. Consulte `git status` e o [checkpoint](docs/CONTINUIDADE.md) para conferir o estado de salvamento antes de retomar; criar uma branch não salva alterações sem commit.

Organização, evento, balcão, catálogo, pedido/itens com snapshots e retirada têm migração SQL e seed fictício idempotente. O núcleo usa `pg`/transações, preços em centavos no servidor, FKs de contexto e unicidade de retirada por pedido. A preparação de pagamento simulado fica apenas em seed/fixtures, sem endpoint aberto. A UI e seu localStorage foram preservados, sem importação automática para o banco.

Setup local Windows, sem Docker/serviço/global ou conta externa:

```powershell
npm run db:local
npm run db:migrate
npm run db:seed
npm run test:integration
```

O primeiro comando baixa binários oficiais PostgreSQL 18.7/EDB com checksum fixado para o cache do usuário e prepara bancos `nopique_dev`/`nopique_test` em `127.0.0.1:55432`. Gera `.env.database.local` privado e ignorado; `.env.example` contém somente exemplos fictícios. Não imprimir ou enviar credenciais. `npm run db:status` consulta e `npm run db:stop` encerra somente esse cluster portátil.

Consulte [modelo, comandos e limitações](docs/NUCLEO_SERVIDOR.md), incluindo uso de PostgreSQL local já existente. Integração requer banco real de teste marcado e opt-in para remover apenas fixtures da execução; não há reset de banco, mock/SQLite ou acesso a produção. **12 testes PostgreSQL reais aprovados em 13/12**, incluindo duas conexões disputando um pedido e exatamente uma retirada persistida; tipos, 19 regras existentes, 34 jornadas de navegador e build isolado também passaram. O ciclo parar/iniciar/verificar do banco local passou. Detalhes e estado de retomada estão no checkpoint.

Ainda não há identidade/sessões/autorização verificadas da equipe. O contexto do núcleo é fixture interna, não autorização recebida do comprador. Antes de expor operações ao navegador, implementar esse acesso, depois pedidos/estoque/reservas, e só então credencial/QR de retirada e Pix conforme suas dependências.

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

- **Cardápio e disponibilidade:** água R$ 5, refrigerante R$ 7 e cerveja R$ 10 disponíveis; suco de uva R$ 8 indisponível para demonstrar o bloqueio. A disponibilidade é definida por produto no catálogo fictício. Itens indisponíveis não entram no pedido, mesmo ao restaurar um carrinho antigo ou adulterado.
- **Carrinho:** adicionar, aumentar/diminuir e remover; valores em centavos, subtotal, total e acesso rápido ao pedido no celular. Dados locais inválidos são descartados sem impedir o uso.
- **Simulação:** “Simular pedido” abre o resumo fictício, sem cobrança, reserva ou autorização de retirada. Pode ser fechado pelo botão ou pela tecla Escape. A ação separada “Criar pedido DEMO” salva o pedido e abre seu acompanhamento; só depois de confirmar a gravação o carrinho é esvaziado. Se falhar, os itens continuam no carrinho. Repetições da mesma tentativa recuperam o pedido anterior neste fluxo local.
- **Pausa local:** expanda “Controles da demonstração” e marque “Pausar novos pedidos simulados”. O carrinho e seus valores são preservados, ajustes continuam permitidos e a simulação fica bloqueada com explicação. Desmarque para retomar. A pausa vale somente para a página aberta e volta ao padrão aberto ao recarregar; não controla um evento real nem representa acesso administrativo.

### Demonstrar do pedido até o balcão

1. Abra `/f/festa-do-campus`, adicione produtos, toque em **Simular pedido** e depois em **Criar pedido DEMO**.
2. Confira o código `DEMO-…`, itens, total e Balcão 01. O pedido começa em **Aguardando pagamento simulado**. Recarregar mantém o pedido neste navegador.
3. Use **Confirmar pagamento simulado**. É uma ação de teste, sem Pix ou dinheiro. O estado passa a **Disponível para retirada simulada**.
4. Abra **Ir ao balcão de demonstração**, ou abra `/balcao/festa-do-campus` em outra aba da mesma origem e perfil do navegador. Busque o código ou selecione um pedido da lista. A lista distingue pendentes, disponíveis e retirados.
5. Confira todos os itens, use **Revisar retirada integral**, marque a conferência e toque em **Confirmar retirada simulada**. A tela do comprador se atualiza na outra aba. Pendentes não permitem retirada; retirados mostram o horário e bloqueiam a repetição normal da ação.
6. Use **Montar novo pedido** para outra compra de teste. Os pedidos anteriores e seus snapshots de produtos/preços/quantidades continuam no histórico.

Prévias verificadas: [comprador no computador](docs/previews/nopique-pedido-comprador-desktop-v1.png), [balcão no computador](docs/previews/nopique-pedido-balcao-desktop-v1.png), [comprador em 320 px](docs/previews/nopique-pedido-comprador-320-v1.png) e [balcão em 320 px](docs/previews/nopique-pedido-balcao-320-v1.png).

As abas devem usar exatamente a mesma origem, por exemplo `http://127.0.0.1:3000`. `localhost` e `127.0.0.1`, portas diferentes ou outro perfil/dispositivo não compartilham esses pedidos.

**Reinício separado:** no comprador ou balcão, expanda “Reiniciar pedidos da demonstração”. A confirmação apaga somente os pedidos DEMO, preservando carrinho, anúncios e dados não relacionados. Há limite de 50 pedidos de teste; o sistema não apaga os anteriores automaticamente. Dados de pedidos inválidos bloqueiam novas gravações e oferecem esse reinício explícito. Armazenamento bloqueado ou cheio informa o erro e mantém o carrinho.

**Limite desta etapa:** código DEMO não comprova pagamento nem autoriza entrega. A área do balcão é aberta, sem senha ou PIN. A sincronização e os bloqueios são locais e podem ser alterados no próprio navegador; não oferecem segurança contra fraude, isolamento por organização/evento, exclusão mútua entre atendentes ou idempotência distribuída. Isso requer servidor, banco e os testes críticos do plano. Pausa e disponibilidade só afetam novas simulações; pedidos já salvos preservam seus itens e valores.

### Verificar

```powershell
npm run typecheck
npm test
npm run build
```

Execute essas verificações em sequência. `typecheck` gera os tipos do Next antes de conferir o TypeScript, inclusive antes do primeiro build.

Para executar o build local: `npm run start`, depois abra o mesmo endereço.

Os testes de regras cobrem carrinho e pedidos: snapshots, transições, repetição, persistência e reinício. As jornadas de navegador cobrem a compra simulada até a retirada, recarga, sincronização entre abas, consulta inexistente e falhas de armazenamento, além das regressões de carrinho, pausa, anúncios e navegação em desktop e emulação de celular:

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

Verificação deste incremento em 10/12/2026: **19 testes de regras e 34 jornadas de navegador aprovados** no Edge headless. Checagem de tipos e build isolado também passaram, executados em sequência. As jornadas incluem o fluxo completo entre abas e as regressões da apresentação, carrinho, pausa, carrossel e anúncios. Capturas de comprador e balcão inspecionadas em desktop e 320 px. Ainda sem teste em aparelhos físicos, festa ou com usuários. Os resultados e a correção de um seletor de teste estão no checkpoint.

### Organização e continuidade

A aplicação de logo para fundos claros, o acabamento da interface e as animações estão descritos no [guia visual](docs/IDENTIDADE_VISUAL.md). O cabeçalho e o rodapé usam branco com contorno preto; o banner escuro mantém sua variante própria.

- `app/`: página, estrutura e CSS; cores/fontes temporárias em tokens no início de `app/globals.css`.
- `app/visual-refresh.css`: revisão de alinhamentos, superfícies, tipografia, cartões e animações, importada depois do CSS estrutural. Todas as animações respeitam movimento reduzido.
- `app/brand-home.css` e `components/brand-home.tsx`: página de apresentação NoPique; `app/f/festa-do-campus/page.tsx` mantém o cardápio separado. A referência estrutural foi o site Skipow, com textos, arte e composição próprios e sem importar números ou promessas comerciais.
- `components/`: interface do cardápio, quantidades e resumo.
- `lib/`: catálogo fictício e regras locais do carrinho.
- `lib/demo-orders.ts` e `lib/demo-order-storage.ts`: snapshots, validação, transições e persistência de pedidos em chave própria; `components/use-demo-orders.ts` compartilha atualizações entre rotas e abas.
- `components/buyer-demo-order.tsx`, `counter-demo.tsx` e `demo-order-ui.tsx`: acompanhamento, balcão e elementos compartilhados; `app/order-demo.css` contém os estilos dessas telas.
- `components/event-carousel.tsx`: banner e prévia local de anúncios; a primeira posição NoPique é fixa na configuração.
- `public/brand/nopique-contorno-grafite-v1.png`: cópia da arte existente, com fundo grafite opaco, usada sem alteração. Origem: `ambição/design/nopique/conceitos/2026-12-09-rodada-03-contorno/`. Não é uma versão transparente nem uma vetorização; original preservado.
- `public/brand/nopique-contorno-preto-fundo-branco-v1.png`: nova versão para áreas claras, editada pela ferramenta integrada de imagens; prompt e uso no guia visual.
- `tests/`: testes de regras e jornadas em navegador.
- [Checkpoint de continuidade](docs/CONTINUIDADE.md): estado real, decisões, verificações e próximo passo.

NoPique é o nome de trabalho escolhido por Tales. A identidade definitiva ainda não foi aprovada; a paleta é temporária. O planejamento permanece na pasta `C:\Users\tales\OneDrive\Documents\ChatGPT\ambição` (README, PLANO_PROJETO, BACKLOG e AGENTS), junto ao trabalho separado de identidade visual. Nenhum desses arquivos foi substituído.

O fluxo local cobre cardápio, pedido, pagamento simulado e retirada integral simulada. [Fontes e limites da referência Skipow](docs/REFERENCIAS_PROTOTIPO.md) foram registrados sem copiar código ou artes. A fundação interna PostgreSQL existe separadamente e está descrita acima. Entrevistas, testes com usuários/aparelhos físicos, parceiro de piloto, acesso autorizado da equipe, integração de pedidos/estoque e pagamentos continuam pendentes.
