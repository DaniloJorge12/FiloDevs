# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

### Chat da Maju

Para rodar com `npm run dev`, copie `.env.example` para `.env.local`
e preencha `MAJU_API_KEY` com a chave privada da Maju da sua Danpro Account.
Na Vercel, cadastre a mesma variável de ambiente no projeto do FiloDevs
e faça um novo deploy. A rota `/api/maju-chat` precisa de execução Node.js
(Vercel Functions em produção). Uma hospedagem estática de `dist/` não executa essa rota.

A integração usa a cota da conta proprietária da chave. Para um site aberto,
configure um limite por IP para `POST /api/maju-chat` na hospedagem.
