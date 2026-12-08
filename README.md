# minha-lista

## Rodar

```bash
yarn dev         # site, usando o banco do projeto Firebase (precisa do .env.local)
yarn dev:local   # site + emuladores locais de login e banco, sem tocar no projeto real
```

## Banco de dados (Firebase SQL Connect)

- `dataconnect/schema/schema.gql`: tabelas (listas, presentes, contribuições, presenças).
- `dataconnect/connector/*.gql`: consultas e gravações, com as regras de acesso.
- `src/dataconnect-generated/`: SDK gerado. Depois de mudar um `.gql`, rode `yarn db:sdk`.
- `src/lib/db.ts`: tudo que o site lê e grava passa por aqui.

Para ligar ao projeto `minha-lista-9115f`:

1. `npx firebase login`
2. Copie `.env.example` para `.env.local` e preencha com `npx firebase apps:sdkconfig web`.
3. No console, em Authentication → Método de login, ative **Anônimo** e **Google**.
4. Confira em `dataconnect/dataconnect.yaml` o serviço, a região e a instância do Cloud SQL
   (`npx firebase dataconnect:services:list`).
5. `yarn db:deploy` publica o esquema e o conector.

## Publicar o site (Vercel)

- O build usa Node 22 (`engines` no `package.json`); o `firebase-tools` não instala em versões mais novas.
- Em Settings → Environment Variables, cadastre as quatro variáveis `VITE_FIREBASE_*` do seu `.env.local`.
  Sem elas o site abre, mas avisa que o Firebase não está configurado.
- No console do Firebase, em Authentication → Configurações → Domínios autorizados, adicione o domínio do site
  para o "Entrar com Google" funcionar.
- `vercel.json` faz os endereços `/l/...` e `/painel/...` abrirem direto.
- O preenchimento automático pelo link do produto roda na função `api/link-preview.js`.
  Ela usa `api/_lib/linkPreview.js`, que é gerado de `server/linkPreview.ts` por `yarn build:api`
  (o `yarn build` já faz isso). Depois de mexer no `.ts`, gere de novo e faça o commit do arquivo gerado.
# minha-lista
