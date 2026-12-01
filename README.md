# F1 HUB

Plataforma Full Stack para consulta e gerenciamento de pilotos e equipes da Fórmula 1. Inclui cadastro/login, JWT, favoritos pessoais, CRUD administrativo e dados iniciais editáveis.

## Tecnologias

- Node.js e Express 5 — API REST
- JavaScript ES Modules
- Prisma ORM 7.10.0 e @prisma/client 7.10.0
- MySQL
- JWT e bcrypt
- React 19 e Vite
- Tailwind CSS 4.3.0
- React Router DOM e Axios
- Lucide React

## Estrutura

```text
F1_project/
├── backend/
│   ├── prisma/schema.prisma
│   ├── prisma/seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   └── .env.example
└── frontend/
    ├── src/components/
    ├── src/context/
    ├── src/pages/
    ├── src/api.js
    └── src/App.jsx
```

## Pré-requisitos

- Node.js 20 ou superior
- npm
- MySQL 8.x acessível localmente ou em um serviço externo
- Git

## Instalação

```powershell
cd backend
npm install
Copy-Item .env.example .env
cd ../frontend
npm install
Copy-Item .env.example .env
```

## Configuração do MySQL

No MySQL, crie o banco:

```sql
CREATE DATABASE f1_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Edite `backend/.env` e ajuste `DATABASE_URL`, por exemplo:

```text
DATABASE_URL="mysql://usuario:senha@localhost:3306/f1_hub"
JWT_SECRET="uma-chave-longa-aleatoria"
CORS_ORIGIN="http://localhost:5173"
ADMIN_EMAIL="seu-admin-local@example.com"
ADMIN_PASSWORD="uma-senha-forte-escolhida-localmente"
```

Nunca envie `.env` para o repositório. O arquivo já está ignorado pelo `.gitignore`.

## Prisma

Na pasta `backend`:

```powershell
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run seed
```

O seed cria quatro equipes, seis pilotos e um usuário administrador. A identidade do administrador é definida pelas variáveis `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD`. Não há credenciais reais incluídas no repositório.

## Executando

Terminal 1:

```powershell
cd backend
npm run dev
```

A API ficará em `http://localhost:4000`.

Terminal 2:

```powershell
cd frontend
npm run dev
```

O frontend ficará em `http://localhost:5173`.

Verifique `http://localhost:4000/api/health`.

## Principais rotas da API

| Método | Rota | Acesso |
|---|---|---|
| POST | `/api/auth/register` | Público |
| POST | `/api/auth/login` | Público |
| GET | `/api/auth/me` | JWT |
| GET | `/api/drivers` | Público |
| GET | `/api/drivers/:id` | Público |
| POST | `/api/drivers` | ADMIN |
| PUT | `/api/drivers/:id` | ADMIN |
| DELETE | `/api/drivers/:id` | ADMIN |
| GET | `/api/teams` | Público |
| GET | `/api/teams/:id` | Público |
| POST | `/api/teams` | ADMIN |
| PUT | `/api/teams/:id` | ADMIN |
| DELETE | `/api/teams/:id` | ADMIN |
| GET | `/api/favorites` | JWT; somente dados do usuário |
| POST | `/api/favorites/:driverId` | JWT |
| DELETE | `/api/favorites/:driverId` | JWT |

A duplicação de favorito é protegida por UNIQUE composto no banco e por tratamento HTTP 409 no backend.

## Testes manuais essenciais

1. Cadastre uma conta e faça login.
2. Consulte a lista pública de pilotos e equipes.
3. Favorite um piloto uma vez e tente repetir a operação; deve ocorrer conflito HTTP 409.
4. Remova o favorito e confirme a atualização.
5. Entre com o administrador configurado no seed.
6. Crie, edite e exclua pilotos e equipes pelo painel administrativo.
7. Confirme que uma conta comum não pode chamar rotas administrativas diretamente.

## Publicação

### Backend no Render

1. Crie um Web Service apontando para o diretório `backend`.
2. Comando de build: `npm install && npm run prisma:generate && npm run prisma:deploy`.
3. Comando de start: `npm start`.
4. Configure `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV=production`, `CORS_ORIGIN`, `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD`.
5. Execute o seed pelo Shell do Render com `npm run seed` somente uma vez.

### Frontend na Vercel

1. Importe o diretório `frontend`.
2. Framework preset: Vite.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Configure `VITE_API_URL=https://SEU-BACKEND.onrender.com/api`.
6. Atualize `CORS_ORIGIN` no backend com a URL pública da Vercel.

URLs públicas configuradas no ambiente do projeto:

- Frontend: pendente
- Backend: pendente
- Banco MySQL: pendente

## Produção e segurança

- Use HTTPS.
- Gere `JWT_SECRET` aleatório de pelo menos 32 caracteres.
- Use senha forte no seed.
- Restrinja o MySQL ao backend sempre que possível.
- Não publique arquivos `.env`, chaves ou credenciais.
