# FinançasFáceis

Controle de gastos pessoais em forma de extrato: mostra o que entrou, o que saiu, quanto sobrou no mês e se você gastou mais ou menos que no mês anterior.

[Site](https://financas-faceis.vercel.app) · [Documentação da API](https://financasfaceis-backend.onrender.com/api-docs)

## Telas

### Painel do mês

![Painel do mês, com entradas, gastos, saldo e gastos por categoria](previews/dashboard.png)

### Página inicial

![Página inicial, com um extrato de exemplo](previews/landing-page.png)

### Relatório em PDF

![Relatório do mês em PDF, tamanho A4](previews/relatorio.png)

## O que faz

- Registra entradas e gastos, com filtro por mês, ano e categoria
- Compara os gastos com o mês anterior, no total e por categoria
- Divide compras em até 60 parcelas
- Repete gastos mensais por até 5 anos
- Edita gastos e exclui gastos e entradas
- Gera o relatório do mês em PDF

## Como funciona

O site em Next.js conversa com uma API em Express, que valida os dados com Zod e grava no PostgreSQL pelo Prisma. O login devolve um token JWT, e a API só entrega ou altera os dados da própria conta.

## Decisões técnicas

- **Dinheiro em centavos inteiros.** No banco, na API e nas somas. Assim, 0,10 + 0,20 − 0,30 dá zero.
- **Parcelas que fecham o total.** R$ 100 em 3 vezes vira 33,34 + 33,33 + 33,33. Compra no dia 31 cai no último dia dos meses mais curtos.
- **Comparação justa.** No mês em andamento, os dois meses contam só até o dia de hoje.

## Tecnologias

- **Frontend:** Next.js, TypeScript, Tailwind CSS, shadcn/ui, React Hook Form, Zod e Chart.js
- **Backend:** Node.js, Express, TypeScript, Prisma, PostgreSQL, Zod, JWT e Swagger

## Como rodar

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

## Autor

Desenvolvido por **Gabriel Macena**
