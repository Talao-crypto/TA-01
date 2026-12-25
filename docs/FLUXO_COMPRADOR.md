# Fluxo do comprador — revisão de 19/12/2026

Tales pediu organizar o cardápio e toda a experiência de carrinho, pagamento e consulta de pedidos, seguida de rodadas de teste. Esta revisão mantém o protótipo local: não integra os pedidos com PostgreSQL, não cria cobrança Pix e não emite autorização de retirada.

## Jornada implementada

1. **Cardápio:** navegação com Cardápio, Meus pedidos e Carrinho; categorias Todas/Sem álcool/Com álcool, disponibilidade e preços visíveis. Trocar categoria não remove itens. O carrossel mantém a NoPique na primeira posição e ocupa menos espaço, especialmente no celular.
2. **Carrinho:** quantidades, remoção, valores e balcão aparecem juntos. A barra móvel leva ao carrinho. “Revisar pedido” abre a conferência; não cria pedido nem confirma pagamento.
3. **Revisão:** itens, total e local de retirada. “Editar carrinho” volta sem perder os itens; Escape fecha e devolve o foco. “Continuar para pagamento simulado” salva um pedido DEMO e somente depois libera o carrinho. Ações ficam fora da região rolável do resumo para atender telas baixas.
4. **Pagamento de teste:** código local, estado pendente, total a simular e uma ação principal. Não existe Pix, cobrança, vencimento financeiro ou comprovante real. Falha de gravação mantém o estado anterior e permite consultar/repetir com o mesmo pedido.
5. **Retirada de teste:** depois da confirmação simulada, o próximo passo e o Balcão 01 ficam em destaque. A área DEMO continua aberta para conferir e simular a retirada integral. Ela não é a área autenticada da equipe e não autoriza entrega real.
6. **Consulta:** Meus pedidos abre o histórico deste navegador. Um aviso no cardápio dá acesso ao pedido atual pendente ou disponível; montar outro carrinho não altera seus itens já salvos.

Pausa, edição local de anúncios e acesso ao balcão de teste ficam em **Ferramentas da demonstração**, recolhidas ao final do cardápio. É necessário expandir esse grupo antes do controle desejado. A edição de anúncios usa portal React para manter o estado do carrossel e posicionar a ferramenta fora da jornada de compra; nenhuma biblioteca nova.

## Alterações e limites

- Etapas Cardápio → Revisão → Pagamento → Retirada compartilhadas entre as telas; a revisão não exibe mais uma mensagem antecipada de sucesso.
- Próxima ação do acompanhamento vem antes do resumo no celular. Código e histórico permanecem acessíveis e os pedidos antigos continuam preservados.
- Erros na atualização de pagamento/retirada simulados agora falam do pedido, sem afirmar que um carrinho já esvaziado foi mantido. Falha na criação continua indicando preservação do carrinho.
- A marca existente foi configurada como ícone da aba, corrigindo o 404 de `/favicon.ico` observado no console do navegador.
- Produtos/preços/limites e regras de transição continuam os mesmos. Dados são fictícios, locais e não oferecem proteção antifraude ou transação entre navegadores.
- Sem dependências novas, alteração de migrações, contas reais, commit, push ou deploy. Alterações anteriores na branch compartilhada foram preservadas.

## Verificação e retomada

**Concluído.** Fechamento geral: **60/60 jornadas de navegador**, 3,9 min; **20/20 testes de regras**; tipos antes da suíte e depois do build com código 0; build isolado `.next-verify` com código 0. Inclui apresentação comercial, carrossel/anúncios, carrinho, pedido/balcão, falhas, teclado e movimento reduzido em desktop/celular emulado. Nenhuma mudança de aplicação depois desses checks.

Histórico: a primeira rodada teve **33/38** jornadas direcionadas aprovadas. Duas falharam por foco inicial incorreto na revisão (desktop/mobile), uma por seletor de teste ambíguo entre alerta do produto e anúncio de rota do Next, e duas por navegação interrompida (`page.goto`/`ERR_NETWORK_IO_SUSPENDED`). A duração reportada ficou distorcida; não usar como benchmark. Foco corrigido abrindo o diálogo após montar seu conteúdo e focando explicitamente o título; seletor restrito ao cartão de ação. Repetição direcionada: **8/8 aprovadas**, 54,8 s. Depois, reabertura passou a restaurar também a rolagem do resumo, com assert de título na viewport; esse refinamento está incluído nos 60/60 finais.

Inspeção de cardápio e pagamento em 320/390/768/1024/1440 px e balcão em 320 px: sem overflow horizontal. Caminho cardápio → revisão → pagamento → balcão sem erros de console/pageerror, após configurar o ícone da aba. Prévias de cardápio desktop/320 px, revisão, pagamento e retirada em 320 px inspecionadas. Isso não substitui teste com pessoas ou aparelhos físicos.

Prévias: [cardápio desktop](previews/nopique-cardapio-organizado-desktop-v2.png), [cardápio 320 px](previews/nopique-cardapio-organizado-320-v2.png), [revisão](previews/nopique-revisao-320-v2.png), [pagamento simulado](previews/nopique-pagamento-320-v2.png) e [retirada simulada](previews/nopique-retirada-320-v2.png).

Arquivos principais: `components/event-menu.tsx`, `buyer-journey.tsx`, `buyer-demo-order.tsx`, `demo-order-ui.tsx` e `event-carousel.tsx`; estilos em `app/buyer-flow.css`, importados no layout; mensagem de falha em `lib/demo-order-storage.ts`. Quatro novas jornadas em `tests/browser/buyer-flow.spec.ts` executadas nos dois perfis, uma nova regra de falha/repetição e ajustes de seletores/abertura das ferramentas nas regressões existentes. Sem supressão de tipos ou retirada de verificações de persistência/transições.

Regressão independente do TA-01: **23/23 testes PostgreSQL reais** e **6/6 jornadas da equipe** aprovados nesta rodada, sem correção de produto. Evidências em [RODADA_REGRESSAO_EQUIPE](RODADA_REGRESSAO_EQUIPE.md). Servidor local 3000 preservado; detalhes finais em [CONTINUIDADE](CONTINUIDADE.md).
