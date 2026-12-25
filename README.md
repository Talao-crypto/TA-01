<p align="center">
  <img src="public/brand/nopique-contorno-preto-fundo-branco-v1.png" alt="NoPique" width="110" />
</p>

<h1 align="center">NoPique</h1>
<p align="center"><strong>Seu pedido no ritmo da festa.</strong><br />Cardápio digital, gestão de evento e reservas de bebidas pelo navegador.</p>

<p align="center">
  <a href="#o-projeto">Projeto</a> ·
  <a href="#telas">Telas</a> ·
  <a href="#rodar-localmente">Instalação</a> ·
  <a href="#testes">Testes</a> ·
  <a href="#documentação">Documentação</a>
</p>

![Página de apresentação da NoPique](docs/previews/readme-apresentacao.png)

## O projeto

A NoPique explora uma forma de escolher bebidas pelo celular e retirar o pedido em um balcão específico. O foco inicial é uma operação pequena: um organizador, um evento, um balcão e poucos produtos.

**Status: desenvolvimento e validação, sem cobrança real.** O catálogo e as reservas já funcionam no PostgreSQL. Pix, QR de autorização e retirada conectada ainda não estão implementados. Não há piloto com público ou validação em aparelhos físicos.

### O que já funciona

- **Gestão do organizador:** cadastro e edição de produtos, preços, disponibilidade, estoque digital, evento, balcão e pausa de novos pedidos.
- **Cardápio conectado:** consulta das configurações do evento e revisão do carrinho antes de reservar.
- **Reservas no servidor:** preço e versão conferidos no servidor, snapshots dos itens, estoque transacional e prazo de dez minutos.
- **Recuperação de pedidos:** cookie privado do comprador e repetição da mesma tentativa sem duplicar a reserva, inclusive após uma resposta perdida.
- **Controle de acesso:** login da equipe, sessões no banco e permissões por organização, evento, balcão e função. Gestão restrita ao organizador.
- **Consulta de reservas:** visão dos últimos 50 pedidos do contexto autorizado, com valores previstos e sem dados privados de compradores.
- **DEMO separado:** cardápio, carrinho, pagamento e retirada simulados, com histórico local, carrossel e anúncios de teste.

## Telas

Capturas reais do ambiente local, com dados fictícios. Os prints mostram a versão em desenvolvimento; não representam uma operação com pagamentos reais.

<details>
<summary><strong>Central do organizador — evento, produtos e estoque</strong></summary>

![Central do organizador](docs/previews/readme-central-organizador.png)

A gestão salva as configurações no banco e verifica as permissões no servidor. O estoque começa em zero até ser configurado explicitamente.

</details>

<details>
<summary><strong>Cardápio conectado — experiência do comprador</strong></summary>

![Cardápio conectado ao PostgreSQL](docs/previews/readme-cardapio-conectado.png)

Os produtos refletem as configurações do organizador. Uma reserva não gera cobrança nem autoriza entrega.

</details>

<details>
<summary><strong>Revisão do carrinho — DEMO local</strong></summary>

<img src="docs/previews/readme-revisao-demo.png" alt="Conferência dos itens antes de criar um pedido DEMO" width="500" />

O DEMO permite experimentar pagamento e retirada simulados, sem consumir o estoque do fluxo conectado.

</details>

Mais capturas: [gestão no celular](docs/previews/nopique-operacao-mobile-320-v1.png) · [comprador no celular](docs/previews/nopique-conectado-mobile-320-v1.png) · [galeria](docs/previews).

## Rodar localmente

### Requisitos

- **Node.js 22.12 ou superior** e npm.
- **Windows**, para o instalador PostgreSQL portátil incluído no projeto.
- Acesso à internet na primeira instalação das dependências e do PostgreSQL.

Os scripts também reconhecem um runtime Node compatível no cache local do Codex, quando disponível. Em outra máquina, instale o Node compatível ou configure `NOPIQUE_NODE_EXECUTABLE`; não dependa do cache de outro computador.

### Instalação

```powershell
git clone https://github.com/Talao-crypto/TA-01.git
cd TA-01
npm ci
npm run db:local
npm run db:migrate
npm run db:seed
npm run staff:setup
npm run dev
```

Abra **[http://127.0.0.1:3000](http://127.0.0.1:3000)**. Mantenha o terminal do servidor aberto.

`db:local` prepara PostgreSQL portátil no cache do usuário, na porta `55432`, sem Docker ou instalação como serviço. O primeiro uso baixa os binários oficiais com checksum fixado. Se já estiver configurado, `npm run db:status` consulta o estado existente; não apague o banco para atualizar.

As migrações são incrementais. O seed insere exemplos fictícios e preserva configurações e estoque existentes. Os arquivos privados `.env.database.local` e `.env.staff.local` são gerados localmente e ficam fora do Git; apenas `.env.example` é versionado.

### Acesso da equipe

Não existe cadastro público nem conta/senha padrão. O seed não cria usuários. Para provisionar um organizador local com senha privada, siga o [guia de acesso da equipe](docs/ACESSO_EQUIPE.md#provisionar-sem-senha-pública).

Depois:

1. Entre em `/equipe/login` e abra a central de operação.
2. Configure produtos, preços, disponibilidade e **estoque de teste para o canal digital**.
3. Abra `/piloto/festa-do-campus` para montar um carrinho e criar uma reserva.
4. Consulte o pedido no comprador e na central do organizador.

Use sempre o mesmo host: `127.0.0.1` e `localhost` têm origens diferentes. A configuração de autenticação usa `http://127.0.0.1:3000` no desenvolvimento local.

## Fluxos e rotas

| Área | Rota | Persistência e finalidade |
| --- | --- | --- |
| Apresentação comercial | `/` | Proposta, funcionamento, dúvidas e contato de exemplo |
| Acesso da equipe | `/equipe/login` | Autenticação e sessões no PostgreSQL |
| Minha equipe | `/equipe` | Contextos e funções autorizados |
| Central do organizador | `/equipe/operacao` | Configuração e consulta de reservas no banco |
| Comprador conectado | `/piloto/festa-do-campus` | Catálogo e reservas pendentes no servidor |
| Cardápio DEMO | `/f/festa-do-campus` | Carrinho e simulação locais, separados do estoque |
| Pedido DEMO | `/f/festa-do-campus/pedido` | Acompanhamento e histórico deste navegador |
| Balcão DEMO | `/balcao/festa-do-campus` | Conferência e retirada integral simuladas |

No DEMO, **Ferramentas da demonstração**, ao final do cardápio, reúne pausa local, personalização de anúncios e acesso ao balcão de teste. Essa área não é um controle administrativo de produção.

## Limites atuais

- **Sem dinheiro real:** não há provedor Pix, cobrança, webhook, reconciliação, devolução ou autorização conectada de retirada. Código visível e print não comprovam pagamento.
- **Reservas sob demanda:** vencem após dez minutos no relógio do banco; a próxima consulta/criação do comprador processa a liberação. Ainda não há worker periódico.
- **Recuperação por navegador:** apagar os cookies pode impedir o acesso aos pedidos. Recuperação independente do dispositivo continua pendente.
- **Operação restrita:** o catálogo público conectado atende o evento fictício `festa-do-campus`. Não há gestão de vendas externas ou validação do estoque físico.
- **DEMO isolado:** os pedidos locais não são importados para o PostgreSQL e não consomem o inventário conectado.
- **Contato ilustrativo:** `contato@nopique.example` não é um canal de atendimento ativo.

## Tecnologias e estrutura

**Next.js · React · TypeScript · PostgreSQL · Better Auth · Playwright**

Versões e comandos exatos estão no [package.json](package.json). Não há dependência de um serviço PostgreSQL contratado.

```text
app/          Páginas, APIs e interfaces da equipe e do comprador
components/   Componentes da apresentação e do DEMO
lib/          Contratos, catálogo e regras locais
server/       Acesso ao banco, autenticação, catálogo e reservas
db/           Migrações incrementais e seed fictício
tests/        Regras, integração PostgreSQL e jornadas de navegador
docs/         Guias de operação, decisões, continuidade e capturas
```

## Testes

Última rodada funcional registrada no [checkpoint](docs/CONTINUIDADE.md), antes desta revisão de documentação:

| Verificação | Resultado |
| --- | --- |
| Regras do DEMO | 20 aprovadas |
| Integração em PostgreSQL real | 40 aprovadas |
| Equipe, gestão e comprador conectado | 20 jornadas aprovadas |
| Regressões da apresentação e do DEMO | 60 jornadas aprovadas |
| TypeScript e build isolado | Aprovados |

As jornadas incluem desktop e celular emulado. Testes de banco verificam concorrência da última unidade, idempotência, expiração e isolamento de permissões. Não substituem ensaio com público, equipamentos e conectividade do evento.

Com o ambiente preparado e o servidor local aberto, execute em sequência:

```powershell
npm run typecheck
npm test
npm run test:integration
$env:PLAYWRIGHT_EXECUTABLE_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
npm run test:staff:e2e
$env:PLAYWRIGHT_BASE_URL = 'http://127.0.0.1:3000'
npm run test:e2e
$env:NOPIQUE_VERIFY_BUILD = '1'
npm run build
Remove-Item Env:\NOPIQUE_VERIFY_BUILD
```

O exemplo usa Edge instalado. Alternativamente, instale o Chromium do Playwright com `npx playwright install chromium` e omita `PLAYWRIGHT_EXECUTABLE_PATH`. A suíte de equipe usa seu próprio servidor em `3101` e banco de teste guardado; o build isolado usa `.next-verify` para preservar o servidor de desenvolvimento. Nunca aponte os testes para dados de produção.

## Documentação

| Guia | Conteúdo |
| --- | --- |
| [Operação conectada](docs/OPERACAO_CONECTADA.md) | Jornada atual, arquitetura, verificações e limites |
| [Painel do organizador](docs/PAINEL_ORGANIZADOR.md) | Gestão, formulários e conflitos de edição |
| [Catálogo e permissões](docs/INCREMENTO_CATALOGO.md) | APIs, validações e autorização |
| [Reservas no servidor](docs/RESERVAS_DESENVOLVIMENTO.md) | Estoque, expiração e concorrência |
| [Acesso da equipe](docs/ACESSO_EQUIPE.md) | Setup, provisionamento e revogação |
| [Fundação PostgreSQL](docs/NUCLEO_SERVIDOR.md) | Banco local e núcleo legado de pedidos/retirada |
| [Fluxo DEMO](docs/FLUXO_COMPRADOR.md) | Cardápio, revisão e simulação local |
| [Identidade e apresentação](docs/VISUAL_COMERCIAL.md) | Direção visual e microinterações |
| [Continuidade](docs/CONTINUIDADE.md) | Estado detalhado e retomada do desenvolvimento |

Próximos marcos: validar a experiência com usuários, definir provedor e recebedor, implementar o ciclo financeiro e a retirada autorizada, e preparar recuperação de pedidos e manutenção periódica. O nome NoPique e a identidade ainda estão em validação comercial.
