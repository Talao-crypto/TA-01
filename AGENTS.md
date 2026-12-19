# Orientações — NoPique

Leia `docs/CONTINUIDADE.md` e `README.md` antes de continuar. Confira `git status` e os arquivos reais; não repita instalações ou geradores cegamente. Atualize o checkpoint antes e depois de cada etapa pequena, com verificações reais e próximo passo exato.

Este checkout contém apresentação comercial e um protótipo fictício de cardápio/carrinho, pedido do comprador e balcão de demonstração. Os pedidos locais sincronizam entre abas da mesma origem/perfil; isso não oferece autorização, proteção contra fraude ou exclusão mútua entre atendentes. Há uma fundação PostgreSQL interna em `server/`/`db/`, sem endpoints e separada das telas, descrita em `docs/NUCLEO_SERVIDOR.md`. Não há pagamentos, autenticação, integração da UI com banco ou estoque real. Toda simulação deve ser explícita e não deve gerar QR de autorização de retirada. Não trate o protótipo como pronto para dinheiro real.

Banco: nunca imprimir credenciais ou usar NEXT_PUBLIC. `.env.database.local` e cache do runtime são privados; só `.env.example` fictício entra no Git. Testes de integração exigem PostgreSQL real nopique_test local com marcador e opt-in; não usar mock/SQLite como evidência de concorrência. Não apagar/resetar bancos existentes. Contexto interno de fixture não substitui identidade/sessão/autorização da equipe e não pode ser aceito de um cliente HTTP. Não expor o núcleo antes dessa camada. Preservar alterações anteriores ainda sem commit, não apenas as que aparecem na branch.

Planejamento de referência: `C:\Users\tales\OneDrive\Documents\ChatGPT\ambição\README.md`, `PLANO_PROJETO.md`, `docs\BACKLOG.md` e `AGENTS.md`. Consulte antes de mudar escopo. Preserve os arquivos em `ambição\design\` do outro chat; identidade definitiva ainda pendente. Não gerar imagens sem necessidade autorizada.

Futuro uso real exige preços em centavos e pagamento verificados no servidor; estoque e retirada com transações e restrições no banco; idempotência, reconciliação e testes de concorrência conforme o plano. Nunca aceitar print/retorno do navegador como confirmação.

Comunique-se em português e separe fatos, hipóteses e propostas. Mudanças pequenas, testes proporcionais. Use somente dados fictícios; não registrar segredos no Git ou logs. Serviços pagos, conta recebedora e decisões comerciais dependem de Tales. Não publicar, fazer push ou criar chats sem solicitação.

## Branches

Tales definiu `main` como base desta versão. Nas próximas tarefas de alteração, criar uma branch `codex/descricao` a partir de `main`, preservando trabalho local existente. Não criar novas branches no fechamento atual além da `main` solicitada. Commit, push e publicação devem respeitar a autorização de cada pedido.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
