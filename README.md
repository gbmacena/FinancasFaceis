# 💰 FinançasFáceis

**Sistema de gerenciamento financeiro pessoal**, desenvolvido para facilitar o controle de entradas, saídas, parcelamentos e compras recorrentes. O projeto foi criado com foco em aprendizado, organização financeira e evolução prática com tecnologias modernas de desenvolvimento web.

---

## 🖼️ Telas

### Painel do mês

![Painel do mês, com entradas, gastos, saldo e gastos por categoria](previews/dashboard.png)

### Página inicial

![Página inicial, com um extrato de exemplo](previews/landing-page.png)

### Relatório em PDF

![Relatório do mês em PDF, tamanho A4](previews/relatorio.png)

---

## ✨ Funcionalidades

- ✅ Cadastro de entradas e saídas financeiras
- ✅ Suporte a parcelamentos mensais, em até 60 vezes, com as parcelas fechando o total
- ✅ Suporte a gastos recorrentes, por até 5 anos
- ✅ Dinheiro em centavos inteiros no banco, na API e nas somas
- ✅ Painel financeiro com saldo, entradas e saídas
- ✅ Filtro por mês, ano e categoria
- ✅ Relatório mensal para salvar em PDF ou imprimir
- ✅ Autenticação via JWT
- ✅ Documentação da API com Swagger
- ✅ Interface responsiva

---

## 🛠️ Tecnologias utilizadas

### 🔹 Backend
- **Node.js**
- **TypeScript**
- **Prisma**
- **PostgreSQL**
- **Zod**
- **JWT**
- **Swagger**

### 🔹 Frontend
- **React com Next.js**
- **TypeScript**
- **Tailwind CSS**
- **React Hook Form**
- **Zod**
- **Shadcn UI**

---

## 💻 Como rodar

Precisa de Node.js 20 e PostgreSQL, com um banco vazio criado.

### API

```bash
cd backend
npm ci
cp .env.example .env
```

Preencha no `.env`:

| Variável | O que é |
| --- | --- |
| `DATABASE_URL` | Endereço do banco: `postgresql://usuario:senha@localhost:5432/financas` |
| `JWT_SECRET` | Segredo que assina o login. Gere com `openssl rand -hex 32` |
| `TRUST_PROXY` | Só com a API atrás de proxy: quantos existem na frente dela |
| `CORS_ORIGIN` | Só com o front fora de `localhost:3000`: o endereço dele |

```bash
npx prisma generate
npx prisma migrate deploy
npm run seed
npm run dev
```

O `seed` cria as categorias e é obrigatório: sem ele não dá para salvar gastos. A API abre em `http://localhost:3001` e a documentação em `http://localhost:3001/api-docs`.

### Front

Em outro terminal:

```bash
cd frontend
npm ci
npm run dev
```

Abra `http://localhost:3000`. Se a API estiver em outro endereço, crie `frontend/.env.local` com `NEXT_PUBLIC_API_URL`.

### Testes

Na pasta `backend`, com o `.env` apontando para um banco de teste já migrado e com seed:

```bash
npm test
```

---

## 🚀 Acesse o projeto
🔗 [Projeto online (Vercel)](https://financas-faceis.vercel.app)  
📄 [Documentação da API (Swagger)](https://financasfaceis-backend.onrender.com/api-docs)  

---

## 👨‍💻 Autor

Desenvolvido por **Gabriel Macena**
