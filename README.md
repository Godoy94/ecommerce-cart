# Norte

Mercado de demonstração feito três vezes, com o mesmo visual e as mesmas funções: uma vitrine em Angular, outra em React e outra em Vue.

Dá para buscar produtos, filtrar por categoria e faixa de preço, ordenar, abrir a página do item, montar um carrinho que fica salvo no navegador e simular um checkout. O pagamento não cobra nada. Os textos da interface estão em português do Brasil e os preços em reais.

O catálogo vem da [DummyJSON](https://dummyjson.com/products). Se a API não responder, cada app usa uma cópia local dos mesmos produtos. O CEP é preenchido pela [ViaCEP](https://viacep.com.br/). Os nomes e as descrições dos produtos permanecem como a API os entrega, em inglês. A interface em volta deles é que está em português.

Projeto de [Gustavo Godoy](https://www.linkedin.com/in/gustavogodoy1994/), desenvolvedor front-end.

## Telas

O desktop mostra o catálogo. O celular mostra o carrinho depois de adicionar um produto.

### React

![Catálogo da Norte no desktop, em React](docs/screenshots/react-desktop.png)

![Carrinho da Norte no celular, em React](docs/screenshots/react-mobile.png)

### Vue

![Catálogo da Norte no desktop, em Vue](docs/screenshots/vue-desktop.png)

![Carrinho da Norte no celular, em Vue](docs/screenshots/vue-mobile.png)

### Angular

![Catálogo da Norte no desktop, em Angular](docs/screenshots/angular-desktop.png)

![Carrinho da Norte no celular, em Angular](docs/screenshots/angular-mobile.png)

## O que a loja faz

- Lista os produtos com busca, filtro de categoria, faixa de preço e ordenação. A busca e os filtros ficam na URL.
- Abre a página do produto, com fotos, estoque e quantidade.
- Carrinho em um painel lateral: incluir, remover, mudar a quantidade e ver o subtotal. O carrinho permanece no `localStorage`.
- Checkout com nome, e-mail, CPF, CEP, endereço e forma de pagamento simulada (Pix, crédito, débito ou boleto). Não pedimos número de cartão.
- O CEP válido consulta a ViaCEP e completa logradouro, bairro, cidade e UF.
- A confirmação mostra o código do pedido e deixa claro que nenhum pagamento foi processado.

Os preços em dólar da API são convertidos para reais com o fator fixo de 5,40, só para a vitrine.

## Como rodar

É preciso Node.js 22. Cada pasta é um projeto independente.

### React

```bash
cd react
npm install
npm test
npm run dev
```

Sobe em http://localhost:5173.

### Vue

```bash
cd vue
npm install
npm test
npm run dev
```

Sobe em http://localhost:5174.

### Angular

```bash
cd angular
npm install
npm test
npm start
```

Sobe em http://localhost:4200.

`npm test` em cada pasta roda a suíte e termina. No Angular o script chama `ng test` sem ficar observando o arquivo, então o mesmo comando serve na máquina e no CI.

A suíte cobre o carrinho, o CPF, o CEP e o pedido gravado no navegador, e também o que a pessoa faz na loja: busca, filtro, ordenação, produto esgotado, carrinho vazio, formulário com dado inválido e um checkout simulado até a confirmação. Quando a API de produtos não responde, o teste confere o aviso do catálogo reservado.

Para repetir só um arquivo:

```bash
(cd react && npx vitest run src/flows.test.tsx)
(cd vue && npx vitest run src/flows.test.ts)
(cd angular && npx ng test --watch=false --filter "fluxo da loja")
```

`npm run build` gera o pacote de produção. No GitHub Actions, o workflow `testes` faz `npm ci`, o build e `npm test` nas três pastas.

## Publicar na Vercel

Cada pasta pode ser um projeto separado. Em **Root Directory**, escolha `react`, `vue` ou `angular`.

As três têm `vercel.json` com rewrite de SPA para `index.html` e `"engines": { "node": "22.x" }` no `package.json`. No Angular, a saída do build é `dist/angular/browser`.

## Angular, React e Vue

A regra de negócio é a mesma: funções puras para o carrinho, o CPF, o CEP e o formulário. O que muda é o encaixe em cada framework.

| Tema | Angular | React | Vue |
| --- | --- | --- | --- |
| Estado do carrinho | Serviço `Cart` com Signals. `items` e `open` são signals; quantidade e subtotal são `computed`. Um `effect` grava o carrinho no `localStorage`. | Contexto com `useState`. Incluir, remover, quantidade e subtotal são funções puras. Um `useEffect` persiste o array. | Store Pinia no formato setup (`ref` e `computed`). Um `watch` chama a mesma persistência no `localStorage`. |
| Formulários e validação | Reactive Forms. Cada campo usa um `ValidatorFn` que delega para `validateCheckout`. O CEP passa por `valueChanges`, `debounceTime` e `switchMap`. | `react-hook-form` com `zodResolver`. O schema Zod reaproveita `validateCheckout` num `superRefine`. O CEP é observado com `watch` e `useEffect`. | Objeto `reactive`. Os erros saem de um `computed` que chama `validateCheckout`. O campo mostra o erro no blur ou no envio. O CEP usa `watch` com debounce. |
| Rotas | `provideRouter` com rotas standalone e `withComponentInputBinding`, então o id do produto e o código do pedido chegam como `input`. Os filtros ficam na query string. | `createBrowserRouter`, com um layout e rotas filhas. Os filtros usam `useSearchParams`. | `vue-router` com `createWebHistory`, rotas nomeadas e `scrollBehavior`. Os filtros ficam em `route.query`. |
| Testes | Vitest pelo `ng test`, com TestBed nos fluxos da tela. Cobre carrinho, checkout, pedido e o caminho do catálogo até a confirmação. | Vitest e Testing Library. A mesma regra, o schema Zod e os fluxos da tela. | Vitest e Testing Library. A mesma regra e os fluxos da tela, com a store e o vue-router. |
