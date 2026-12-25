# Acesso da equipe — desenvolvimento local

Incremento de 19/12/2026. Compradores continuam sem cadastro. `/equipe/login` e `/equipe` usam identidade/sessão reais; `/balcao/festa-do-campus` continua uma demonstração aberta, local e separada. Nenhuma operação de criação/retirada do núcleo foi exposta neste incremento. Dinheiro real continua fora do escopo.

## Preparar

Requer PostgreSQL local do projeto e Node **>=22.12**. O Node global 20.17 deste computador é antigo para dependências atuais do Better Auth. Os scripts selecionam, por processo, um Node compatível já disponível: executável atual, `NOPIQUE_NODE_EXECUTABLE` ou runtime Node 24.22.3 incluído no cache do Codex. Não instalam nem alteram Node/PATH global. Em outra máquina, disponibilize um Node compatível antes de `npm ci`.

Na pasta TA-01:

```powershell
npm run db:status
npm run db:migrate
npm run db:seed
npm run staff:setup
npm run dev
```

`db:status` apenas consulta o cluster existente; se parado, use `db:local` conforme o guia do núcleo. Não recrie ou apague o banco. `staff:setup` cria somente `.env.staff.local` ignorado, com segredo aleatório e origem `http://127.0.0.1:3000`; preserva arquivo já existente e não cria conta. `.env.database.local` também é privado. O launcher dos scripts npm carrega ambos **antes** de iniciar Next/CLI e passa o ambiente ao processo; o módulo server-only apenas lê variáveis. Arquivos privados não entram no grafo de tracing da aplicação. Ambiente já definido tem precedência. Nenhuma variável secreta usa `NEXT_PUBLIC`. Alterar configuração requer reiniciar seu processo com os scripts npm; invocar o CLI do Next diretamente não faz esse carregamento customizado.

O segredo deve ser o valor aleatório de **48 bytes em hexadecimal (96 caracteres)** gerado pelo setup. Placeholders não passam pela validação. No `.env.example`, as chaves de equipe são comentadas para que copiar o exemplo de banco não substitua o segredo privado gerado.

Se um servidor já estava aberto com o Node antigo, seu responsável deve reiniciá-lo com `npm run dev`; não encerre processos de outro chat. Use exatamente a origem configurada, inclusive host/porta. `localhost` e `127.0.0.1` não são intercambiáveis para cookie/origem. HTTPS habilita `Secure`; HTTP só é aceito em loopback explícito, para desenvolvimento.

## Provisionar sem senha pública

Somente comando local; não há signup/reset/admin público nem conta/senha padrão. A migração 002 não cria usuários. O seed continua fictício e não provisiona identidades. Escolha um e-mail de teste sob domínio reservado e seu próprio nome fictício. Com o seed, os IDs abaixo representam organização/evento/Balcão 01 fictícios:

```powershell
$env:STAFF_EMAIL = Read-Host 'E-mail fictício da equipe'
$env:STAFF_NAME = Read-Host 'Nome de exibição fictício'
$env:STAFF_ROLE = 'attendant' # ou organizer; limitado a este vínculo
$env:STAFF_ORGANIZATION_ID = '10000000-0000-4000-8000-000000000001'
$env:STAFF_EVENT_ID = '20000000-0000-4000-8000-000000000001'
$env:STAFF_COUNTER_ID = '30000000-0000-4000-8000-000000000001'
$staffPassword = Read-Host 'Senha privada (12 a 128 caracteres)' -AsSecureString
try {
  $env:STAFF_PASSWORD = [System.Net.NetworkCredential]::new('', $staffPassword).Password
  npm run staff:manage -- create
} finally {
  Remove-Item Env:\STAFF_PASSWORD -ErrorAction SilentlyContinue
  $staffPassword.Dispose()
  Remove-Variable staffPassword
}
```

Não digite a senha em argumentos, comandos literais no histórico, arquivos versionados ou mensagens. O comando passa a senha em memória/ambiente para a biblioteca, que calcula o hash; não a imprime. Conta já existente é recusada, sem alterar senha ou vínculo. Não há recuperação automática nesta etapa. Administradores do computador/processo continuam capazes de acessar o ambiente; a implantação segura ainda requer sua própria preparação.

Abra `/equipe/login`, entre, confira evento/balcão/função, recarregue e use **Sair da equipe**. O comprador e cardápio não exigem login. A área informa explicitamente que pedidos/estoque/pagamento ainda não estão conectados.

## Revogar localmente

Mantenha `STAFF_EMAIL` com o e-mail da conta escolhida, sem senha. Comandos não recebem identidade/permissão do navegador:

```powershell
npm run staff:manage -- revoke-sessions
npm run staff:manage -- disable-user
```

O primeiro encerra todas as sessões dessa conta. O segundo desativa a identidade e bloqueia também novos logins; a consulta seguinte de uma sessão existente já nega acesso. Para revogar só um vínculo, obtenha seu UUID por consulta administrativa local autorizada, defina `STAFF_MEMBERSHIP_ID` e rode `npm run staff:manage -- revoke-member`. Não há painel de administração/provisionamento público nem reativação automática. Vínculos e identidades são conferidos a cada acesso, sem cache de autorização.

## Modelo e fronteiras

- Better Auth **1.7.31** e suas dependências/lockfile fixados; driver pg já existente. A biblioteca cuida de senha, geração/assinatura de sessão, verificação e cookies. Não há criptografia própria.
- `002_staff.sql`: tabelas `public.nopique_staff_*` geradas com `getMigrations(auth.options).compileMigrations()` da versão fixada; `nopique.staff_identities` e `staff_memberships` próprias. Não alterar migração aplicada; mudanças futuras exigem 003+. A 001 foi preservada.
- Sessão em PostgreSQL, duração absoluta **8 horas**, sem renovação automática/cache de sessão em cookie. Cookie persistente `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` em HTTPS. Logout remove a sessão e expira cookie. Revogação local remove sessões ou desativa identidade/vínculo.
- `server/staff-access.ts` consulta sessão + identidade ativa + vínculo não revogado, faz joins com contexto e devolve DTO limitado. Função e contexto autorizados vêm do banco; papel/org/evento enviados pelo cliente não autorizam nada. Organizador também fica limitado ao vínculo exato de evento/balcão; não há acesso global implícito.
- `/equipe/contexto` é apenas consulta autorizada somente leitura. Requer sessão e os três IDs exatos, com 401/403 e `no-store`. Sem compradores, preços, pedidos ou alterações. É seletor de recurso, não concessão de permissão.
- Handler público só monta POST `sign-in/email` e `sign-out`. Origem exata, JSON e verificação CSRF/origem da biblioteca permanecem ativos; callback fixo `/equipe`, sem `returnTo` dinâmico. Cadastro público e endpoint GET de sessão não são expostos. JSON de login não devolve token; mantém só `Set-Cookie` da biblioteca. Erros não enumeram contas.
- Throttle persistido em PostgreSQL: **5 tentativas de login por 60 segundos**, habilitado também em dev. Nesta implantação local existe um bucket agregado controlado pelo servidor, sem confiar em X-Forwarded-For/header enviado pelo cliente. Todas as contas compartilham esse limite; isso reduz tentativas e pode bloquear temporariamente outros membros locais. Não é uma configuração de proxy/distribuição pronta para hospedagem; antes de expor externamente, definir proxy confiável, limites por origem/conta e monitoramento.

O núcleo de negócio continua interno; futuras operações precisam chamar autorização em **cada** operação e tratar mudanças concorrentes de autorização quando integradas às transações. Ter login não integra os pedidos do localStorage ao banco. Estoque/reservas, recuperação segura do comprador, credencial/QR e Pix continuam etapas distintas. Não aceitar print/código público como autorização de entrega.

Antes de ligar a retirada: o identificador do usuário Better Auth é textual; `actor_id` do núcleo original é UUID de fixture. A integração precisa de migração de auditoria/vínculo ou mapeamento estável no servidor, com FK e testes. Não passar diretamente um ID textual ao núcleo nem inventar UUID no cliente. Nenhuma operação desse núcleo recebe hoje o DTO da equipe.

Prévias inspecionadas: [login desktop](previews/nopique-equipe-login-desktop-v1.png), [área desktop](previews/nopique-equipe-area-desktop-v1.png), [login 320px](previews/nopique-equipe-login-mobile-320-v1.png), [área 320px](previews/nopique-equipe-area-mobile-320-v1.png). Sem overflow horizontal, com foco visível e movimento reduzido. Não houve ensaio em aparelho físico ou com usuários.

## Verificar

```powershell
npm run test:integration
$env:PLAYWRIGHT_EXECUTABLE_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
npm run test:staff:e2e
npm run typecheck
npm test
$env:PLAYWRIGHT_BASE_URL = 'http://127.0.0.1:3000'
npm run test:e2e
Remove-Item Env:\PLAYWRIGHT_BASE_URL
$env:NOPIQUE_VERIFY_BUILD = '1'
npm run build
Remove-Item Env:\NOPIQUE_VERIFY_BUILD
```

Execute em sequência. Integração exige nopique_test real, marcador e opt-in; falha se indisponível, sem mock/SQLite. Fixtures criam senhas aleatórias apenas em memória e limpam seus próprios UUIDs. Testes HTTP verificam cookies, origem/CSRF, callback, limites e resultado sem token. Browser dedicado usa porta **3101**, saída `.next-auth-test`, banco de teste guardado e origem própria; não reutiliza servidor de produção/dev. Porta deve estar livre. Traces/vídeos/screenshots automáticos estão desativados para não registrar senha/cookie; prévias explícitas são feitas antes do preenchimento ou depois do login, com nomes fictícios. `test:e2e` continua a regressão DEMO/landing, reaproveitando 3000 quando solicitado.

Resultados finais de 19/12: **23/23 PostgreSQL reais** (12 núcleo + 11 equipe/HTTP/CLI), **6/6 jornadas equipe**, **40/40 regressões gerais**, **19/19 regras**, tipos/build aprovados. Último build sem aviso de tracing;11 manifests sem referência aos arquivos privados e 0 segredo nos estáticos. Os erros de preparo/teste e suas correções estão preservados no checkpoint. Nenhum desses checks representa validação com usuários ou liberação para dinheiro real.

## Referências consultadas

Documentação oficial do [Better Auth — instalação](https://www.better-auth.com/docs/installation), [e-mail/senha](https://www.better-auth.com/docs/authentication/email-password), [sessões](https://www.better-auth.com/docs/concepts/session-management), [rate limit](https://www.better-auth.com/docs/concepts/rate-limit), [segurança/origem](https://www.better-auth.com/docs/reference/security) e [Next.js](https://www.better-auth.com/docs/integrations/next). Também guias locais da versão instalada do Next: autenticação/DAL, Route Handlers, cookies, variáveis de ambiente e serverExternalPackages. Resultados realmente executados ficam no checkpoint; estes comandos não são por si evidência de aprovação.
