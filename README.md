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

Para rodar com `npm run dev`, copie `.env.example` para `.env`
e configure `MAJU_API_URL` com o endereço da API e `MAJU_API_KEY` com a chave privada da Maju da sua Danpro Account.
Essas variáveis são usadas apenas pelo servidor, sem o prefixo `VITE_`.
Na Vercel, cadastre as duas variáveis de ambiente no projeto do FiloDevs
e faça um novo deploy. A rota `/api/maju-chat` precisa de execução Node.js
(Vercel Functions em produção). Uma hospedagem estática de `dist/` não executa essa rota.

A integração usa a cota da conta proprietária da chave. Para um site aberto,
configure um limite por IP para `POST /api/maju-chat` na hospedagem.

### Frase no perfil

O botão do perfil inicia uma conversa guiada na Maju. A introdução e a validação das três palavras são locais. A geração usa apenas essas palavras, sem histórico ou pesquisa, com limite de 96 tokens; combinações repetidas reutilizam o resultado em memória.

Salvar ou remover envia somente `frase` (texto ou `null`) para `PUT /api/usuarios/:id`. A interface só confirma a alteração depois que a API devolve a frase salva. O cadastro continua sem esse campo.

A pasta `projeto-final-backend-main` contém a API consultada. Para disponibilizar a função em produção, publique também a permissão de proprietário em `src/middlewares/isOwnerOrAdmin.js` e `src/routes/usuariosRoutes.js` nesse backend. O banco precisa ter recebido a migração `20261202203342_add_frase_to_usuario`. O deploy do front não publica essa pasta como backend.

Verificações: `node --test tests/profile-phrase.test.mjs` e `npm test --prefix projeto-final-backend-main`.
