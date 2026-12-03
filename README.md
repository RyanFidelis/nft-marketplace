# Obsidian NFT Marketplace

Projeto React + TypeScript com TanStack Router, TanStack Query, Axios, MSW, Socket.IO, Tailwind CSS e Playwright.

## Executar

```bash
npm install
npm run dev
```

A aplicação abre no endereço informado pelo Vite. O MSW é iniciado no navegador e intercepta as chamadas `/api`.

## Conta de demonstração

- E-mail: `demo@obsidian.art`
- Senha: `demo123`

## Organização

- `src/components`: layout, cabeçalho, rodapé e componentes reutilizáveis.
- `src/pages`: páginas independentes do marketplace.
- `src/lib`: cliente Axios e dados de demonstração.
- `src/mocks`: handlers REST do MSW.
- `server`: servidor Socket.IO simulado.
- `tests`: testes E2E com Playwright.

## Busca

O botão Buscar NFTs abre uma janela de busca com campo editável e sugestões de obras. A busca também pode ser feita pelo campo do catálogo. Selecionar uma sugestão abre diretamente os detalhes da obra.

## Minha coleção

A rota `/collection` apresenta somente os NFTs de pedidos confirmados do usuário autenticado. O perfil permanece separado na rota `/profile`. Os pedidos simulados registram o identificador do usuário para evitar misturar coleções entre contas.

## Observações

As compras, carteiras, autenticação e ativos são simulados. Nenhuma transação blockchain real é realizada. Os dados do MSW são persistidos no armazenamento local do navegador para permitir a continuidade durante refresh.


## Organização das páginas

Cada tela possui seu próprio arquivo dentro de `src/pages`:

- `Home.tsx` — página inicial e catálogo com filtros, ordenação e paginação.
- `DetalhesNFT.tsx` — detalhes de cada NFT.
- `Cart.tsx` — carrinho de compras.
- `Finalizar.tsx` — finalização da compra.
- `Login.tsx` — login.
- `Registro.tsx` — cadastro de conta.
- `Perfil.tsx` — perfil, indicadores e histórico de compras.
- `Favorites.tsx` — favoritos.
- `Colecao.tsx` — coleção adquirida.
- `Pedido.tsx` — confirmação e detalhes do pedido.

As rotas continuam com os endereços `/register`, `/profile`, `/collection` e `/order/:id`, para manter a navegação e os links compatíveis. Os nomes dos arquivos são independentes dos endereços das páginas.

## Melhorias incluídas

- Carrinho, favoritos, carteiras, perfil e pedidos separados por usuário.
- Rotas de dados privados exigem uma sessão válida nos handlers do MSW.
- Histórico de pedidos e painel com compras realizadas, total investido e quantidade de NFTs adquiridos.
- Paginação no catálogo.
- Checkout com resumo dos itens, taxa de rede e mensagens de erro.
- Chave de idempotência nova por compra, preservada durante uma tentativa para evitar duplicidade em reenvios.
- Testes E2E atualizados para as telas e fluxos atuais.

**Importante:** este projeto continua sendo uma demonstração local. O MSW simula autenticação e armazenamento no navegador; isso não substitui um backend real, hash de senhas, banco de dados, validação de pagamentos ou segurança de produção. Nenhuma transação blockchain real é realizada.
