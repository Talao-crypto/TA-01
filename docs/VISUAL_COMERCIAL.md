# Página comercial — Campus edition

Revisão autorizada por Tales em 19/12/2026, depois do commit `5531640`. A página `/` mantém código e identidade NoPique próprios, com roxo/lima, logo clara e composição universitária com acabamento profissional. Referência de jornada: Skipow; nenhum código ou arte de terceiros foi importado.

## Entrega visual

- Abertura com grade, órbitas, tipografia de cartaz, adesivos e celular flutuante.
- Faixa contínua, estrela em rotação, entradas ao rolar, respostas em hover/foco e indicador de progresso de leitura onde suportado.
- Prévia interativa de escolher, acompanhar e retirar, em formato de ingresso. São ilustrações dos estados DEMO, sem confirmação financeira ou QR de autorização.
- Propostas selecionáveis para atléticas, repúblicas e produtores, sem métricas ou depoimentos inventados.
- Preparação do piloto, contato exemplar, FAQ e chamadas para a demonstração preservados. Links para `/equipe/login` no cabeçalho e rodapé; implementação de autenticação coordenada no chat TA-01.
- Botão para pausar/retomar efeitos, preferência de movimento reduzido, operação por teclado e estados de seleção anunciados. Pausar nunca deve esconder seções novas ou o ingresso interativo.

## Arquivos e verificação

Mudanças concentradas em `components/brand-home.tsx`, `app/brand-home.css` e `tests/browser/home.spec.ts`. Nenhuma dependência visual nova, imagem gerada, alteração do cardápio ou acesso a banco pela landing.

Primeira execução: 8/8 jornadas da página comercial aprovadas no Edge headless, desktop e celular. Inspeção adicional em 320, 390, 768 e 1440 px sem rolagem horizontal e sem erros de JavaScript. Capturas `test-results/campus-desktop.png` e `test-results/campus-320.png` inspecionadas (arquivos locais ignorados).

Após essa execução, o link da equipe também ficou visível no cabeçalho móvel e a pausa passou a desativar entradas de seções/ingressos para impedir conteúdo congelado invisível. Verificação final dessas alterações: **8/8 jornadas aprovadas novamente**, incluindo troca de ingresso e navegação a uma seção nova com efeitos pausados (31,2 s). Tipos/build e testes da autenticação pertencem ao fechamento coordenado do incremento; não estão declarados aprovados por esta nota.

Sem commit, push ou deploy nesta revisão. A landing segue identificando o produto em desenvolvimento e o contato fictício.

## Estudo do Reel enviado por Tales

Referência: https://www.instagram.com/reel/DgXj5pJx6eU/. A consulta web simples falhou; o Reel público foi acessado no navegador. A extração do arquivo pela API de mídia falhou, portanto esta avaliação se baseia em quadros observados durante a reprodução e nos rótulos visíveis, sem análise automática integral nem alegação de ouvir o áudio. Duração informada pelo elemento de vídeo: 66,6 s. Nenhuma mídia do Reel foi incorporada ao site.

Os quadros observados incluem uma página em perspectiva (sem timestamp registrado nessa primeira captura); lista dos efeitos por volta de 37–44 s; apresentação de cartões curvos em 55 s e exemplo de vários cursores por volta de 60 s. Os nomes visíveis orientam o estudo; não são afirmações sobre a implementação interna dos sites creditados.

| Efeito observado ou listado | Decisão para a NoPique | Motivo |
| --- | --- | --- |
| Liquid cursor reveal | Adaptar para iluminação radial localizada no cenário | Preserva texto e cursor nativos, sem simulação de fluido ou canvas |
| 3D page flythrough | Usar apenas inclinação máxima de 2,5°/3° no cenário decorativo | Dá profundidade sem transformar a navegação inteira |
| Object click momentum | Não aplicar aos botões de compra/login | Alvos precisam permanecer previsíveis ao clicar |
| Particle disintegration | Não aplicar | Dissolver informações prejudicaria leitura e exigiria efeitos mais caros |
| Genie scroll | Não aplicar ao conteúdo principal | Evitar distorção de texto e alteração do comportamento de rolagem |
| 3D product flip | Aproveitar a linguagem de profundidade, sem esconder conteúdo no verso | As informações e chamadas continuam disponíveis sem hover |
| Hyperspace tunnel | Não aplicar | Movimento intenso e pouco relacionado à explicação da compra |
| Clip-path reveal | Aplicar uma vez ao cartaz ilustrativo quando entra na tela | Efeito visual concentrado, sem revelar informações críticas aos poucos |
| Cartões curvos e vários cursores nos exemplos finais | Não reproduzir | Não acrescentam clareza à jornada nem representam colaboração real |

Implementação adicional: inclinação com perspectiva e luz do cursor só em mouse com hover e sem preferência de movimento reduzido; brilho breve na chamada principal ao hover; revelação por recorte no cartaz. Não há biblioteca visual nova, shader, áudio automático, captura do scroll ou substituição do cursor. O botão de pausa e a preferência de movimento reduzido também desativam essas adições. Celulares preservam o layout estático e os controles de toque.

A avaliação de custo é qualitativa: poucos elementos, transformações pequenas e escopo decorativo. Não foi realizado benchmark em aparelhos físicos; testes em emulação não comprovam desempenho em todo celular. Após as adições: 9/10 jornadas aprovadas na primeira execução; a jornada desktop de profundidade movia o mouse antes da hidratação e foi corrigida para concluir uma interação antes do hover, além de aguardar a transição de desativação. Repetição direcionada desktop/mobile: 2/2 aprovadas (13,6 s). No fechamento coordenado, **40/40 jornadas gerais aprovadas**, incluindo todas as dez da página comercial e as regressões do cardápio, carrinho, anúncios, pausa e pedidos DEMO. Resultados de autenticação, tipos e build consolidados separadamente em `docs/CONTINUIDADE.md`.

Revisão final do controle de pausa: também desliga transições e o brilho da chamada no hover. Repetidos os quatro casos de pausa/profundidade em desktop/mobile: **4/4 aprovados**, 16,5 s. Apenas CSS decorativo foi ajustado após a suíte geral; o build final coordenado incorpora essas regras.

## Revisão comercial 2 — 19/12/2026

Esta revisão prevalece sobre a descrição visual inicial no que mudou. Tales pediu comparação direta com a Skipow, um cabeçalho mais forte e argumentos comerciais sobre terminais, papel, venda circulante e oportunidades de venda. Trabalho preservado na mesma branch compartilhada, sem commit/publicação.

### Comparação usada para decidir

Referência consultada: [Skipow](https://skipow.com.br/), conteúdo público e cabeçalho inspecionados no navegador. A comparação avalia a apresentação pública; não comprova resultados comerciais ou implementação interna do concorrente.

| Aspecto | NoPique antes desta revisão | Decisão implementada |
| --- | --- | --- |
| Cabeçalho | Faixa branca, logo isolada e links pouco diferenciados | Cápsula escura fixa ao rolar, marca composta, navegação central, acesso de equipe e chamada comercial em lima; menu móvel com Escape e fechamento ao navegar |
| Valor comercial | Ênfase em estética e experiência demonstrativa | Benefícios explicando menor dependência de terminais extras, fichas/impressões e venda ambulante; facilidade de compra como oportunidade de novos pedidos |
| Operação | Jornada do comprador, sem comparação clara | Seletor entre operação tradicional e modelo digital proposto; balcão preparado como condição do benefício |
| Confiança | Avisos espalhados e quatro dúvidas básicas | Papéis de público/equipe/organização; recursos atuais separados das integrações futuras; regra de pagamento e retirada explicada |
| Decisão comercial | Contato e convite genéricos | Preparação do piloto em quatro passos, abordagem de custo, recebedor, conectividade e contingência; nove perguntas frequentes |

A Skipow apresenta compra, equipe, benefícios, operação e segurança em blocos próprios. A NoPique passa a responder essas perguntas com conteúdo e identidade próprios. Não foram importados percentuais, depoimentos, promessas de ausência de filas, preços ou condições do concorrente.

### Argumentos e limites

- Compra pelo celular pode reduzir a necessidade de maquininhas adicionais no canal digital após a integração de pagamento. Isso não elimina automaticamente outros canais ou a contingência.
- Pedido digital pode substituir fichas físicas e parte das impressões operacionais; não substitui documentos fiscais obrigatórios.
- QR em pontos do evento pode reduzir a dependência de vendedores circulando com placas/terminais. Equipe e formato continuam sendo decisões da operação.
- Menos atrito para escolher/comprar pode reduzir desistência e favorecer novos pedidos. Sem piloto, a NoPique não apresenta aumento de vendas como resultado comprovado nem inventa percentuais.
- Cada benefício traz suas condições; a página identifica o produto em desenvolvimento e o contato de exemplo. Sem cobrança, envio de mensagens, cadastro de leads ou alegação de painel financeiro existente.

### Novo Reel e microinterações

Referência: [Reel Dg3DnFGOvo9](https://www.instagram.com/reel/Dg3DnFGOvo9/). A consulta web simples falhou; no navegador público foi possível ler a legenda com os princípios e observar exemplos durante reprodução (duração no elemento: 22,75 s). Quadros observados incluíram elasticidade em aproximadamente 5,65 s e ação secundária em 16,9 s. Não houve análise de áudio ou extração do arquivo, nem cópia de mídia/código.

Aplicações escolhidas: hierarquia de uma ação comercial principal; alvos com pelo menos 44 px nos novos controles; respostas de clique curtas; entradas de cartões em sequência com atrasos de 45–180 ms; menu surgindo do canto superior em 180 ms; troca de operação/ingresso em 200–240 ms; confirmação real de cópia do endereço de exemplo, com feedback e alternativa quando clipboard falha. Esses tempos são escolhas da implementação, não um benchmark de latência do produto.

Pausa e movimento reduzido desligam as adições; ações continuam disponíveis sem aguardar animação. Não foram acrescentados rubber banding no scroll, squash/stretch em texto, cursores substitutos, confete ou movimento intenso em operações frequentes. O TA-01 concluiu em paralelo os refinamentos dos controles DEMO, registrados em [MICROINTERACOES_DEMO](MICROINTERACOES_DEMO.md); esta revisão não altera regras de pedido ou autenticação.

### Verificação desta revisão

- Tipos aprovados antes da inspeção inicial.
- Primeira execução da home:16/16 jornadas aprovadas, incluindo menu/Escape/foco, operação por teclado, condições dos benefícios e cópia/feedback.
- Inspeção em320/390/768/1024/1440px sem overflow horizontal e sem pageerrors. Capturas desktop e320px inspecionadas.
- Depois dessa rodada, menu foi ajustado para abrir sobre o conteúdo sem deslocá-lo, fundo opaco e alinhamento superior do cabeçalho. Bounding box do hero permaneceu no mesmo lugar ao abrir o menu. **16/16 jornadas repetidas e aprovadas em 56,5 s**, incluindo assert de que o menu não desloca o hero. Depois o título de benefícios foi refinado para expressar oportunidade, sem mudar comportamento.
- Fechamento conjunto aprovado: **52/52 jornadas gerais**, em 3,1 min, incluindo as 16 comerciais e as seis novas de microinterações DEMO; **19/19** testes de regras; `typecheck` antes da suíte e após o build, ambos código 0; build isolado em `.next-verify` concluído com código 0. Resultados e retomada em [CONTINUIDADE](CONTINUIDADE.md). Nenhuma mudança de aplicação após esses checks.
- Prévias desta versão: [cabeçalho](previews/nopique-header-v2-desktop.png), [desktop](previews/nopique-vendas-v2-desktop.png), [320 px](previews/nopique-vendas-v2-320.png), [menu móvel](previews/nopique-vendas-v2-menu-320.png). São previews do desenvolvimento, não publicação.
