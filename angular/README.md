# Norte — Angular

A mesma loja do monorepo, em Angular com componentes standalone, Signals, Reactive Forms e Tailwind CSS.

Na raiz do repositório está o guia completo, com capturas e a comparação entre os três apps.

```bash
npm install
npm test
npm start
```

O app sobe em http://localhost:4200. Na Vercel, use este diretório como Root Directory. O `vercel.json` aponta o build para `dist/angular/browser`, reescreve as rotas da SPA e o `package.json` pede Node.js 22.
