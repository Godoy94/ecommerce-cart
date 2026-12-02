# Norte — React

A mesma loja do monorepo, em Vite, React, TypeScript, React Router, Tailwind CSS, react-hook-form e Zod.

Na raiz do repositório está o guia completo, com capturas e a comparação entre os três apps.

```bash
npm install
npm test
npm run dev
```

O app sobe em http://localhost:5173. `npm test` roda o Vitest: a regra do carrinho e do checkout, e os fluxos da tela com Testing Library. Um arquivo só: `npx vitest run src/flows.test.tsx`.

Na Vercel, use este diretório como Root Directory. O `vercel.json` reescreve as rotas da SPA e o `package.json` pede Node.js 22.
