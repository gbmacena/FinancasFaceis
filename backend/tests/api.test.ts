// Precisa de DATABASE_URL apontando para um banco de teste, com migrações e seed.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Server } from "node:http";
import { AddressInfo } from "node:net";
import test, { after, before } from "node:test";
import app from "../src/app";
import { prisma } from "../src/utils/prisma";

const PASSWORD = "Teste#2026";
const emails: string[] = [];
let server: Server;
let base: string;

const call = async (method: string, path: string, options: { token?: string; body?: object } = {}) => {
  const response = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${options.token ?? ""}` },
    body: options.body && JSON.stringify(options.body),
  });
  return { status: response.status, body: await response.json() };
};

const login = (email: string, password: string) => call("POST", "/auth/login", { body: { email, password } });

const createUser = async () => {
  const email = `${randomUUID()}@teste.com`;
  emails.push(email);
  await call("POST", "/auth/register", { body: { name: "Teste", email, password: PASSWORD } });
  const { body } = await login(email, PASSWORD);
  return { email, uuid: body.user.uuid as string, token: body.accessToken as string };
};

type TestUser = Awaited<ReturnType<typeof createUser>>;

const createExpense = (user: TestUser, data: object) =>
  call("POST", `/transactions/${user.uuid}/expenses`, {
    token: user.token,
    body: { title: "Compra", valueInCents: 10000, date: "2026-01-31", categoryId: 1, ...data },
  });

const createEntry = (user: TestUser, body: object) =>
  call("POST", `/transactions/${user.uuid}/entries`, { token: user.token, body });

const dashboard = async (user: TestUser, month: string) =>
  (await call("GET", `/users/${user.uuid}/dashboard?month=${month}`, { token: user.token })).body;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}/api`;
});

after(async () => {
  const user = { email: { in: emails } };
  await prisma.entries.deleteMany({ where: { user } });
  await prisma.expense.deleteMany({ where: { user } });
  await prisma.recurringExpense.deleteMany({ where: { user } });
  await prisma.user.deleteMany({ where: user });
  await prisma.$disconnect();
  server.close();
});

test("ninguém lê nem altera os dados de outra pessoa", async () => {
  const ana = await createUser();
  const bia = await createUser();
  await createExpense(ana, {});
  const [expense] = (await dashboard(ana, "2026-01")).expenses;

  const { token } = bia;
  const entry = { valueInCents: 100, date: "2026-01-01" };
  assert.equal((await call("GET", `/users/${ana.uuid}`, { token })).status, 403);
  assert.equal((await call("PUT", `/users/${ana.uuid}`, { token, body: { name: "Bia" } })).status, 403);
  assert.equal((await call("GET", `/users/${ana.uuid}/dashboard`, { token })).status, 403);
  assert.equal((await call("POST", `/transactions/${ana.uuid}/entries`, { token, body: entry })).status, 403);
  assert.equal((await createExpense({ ...ana, token }, {})).status, 403);

  const path = `/transactions/expenses/${expense.uuid}`;
  assert.equal((await call("PUT", path, { token, body: { title: "x", date: "2026-01-31" } })).status, 404);
  assert.equal((await call("DELETE", path, { token })).status, 404);
  assert.equal((await call("DELETE", path, { token: ana.token })).status, 200);

  await createEntry(ana, entry);
  const [income] = (await dashboard(ana, "2026-01")).entries;
  assert.equal((await call("DELETE", `/transactions/entries/${income.uuid}`, { token })).status, 404);
  assert.equal((await dashboard(ana, "2026-01")).entries.length, 1);
});

test("editar um gasto muda só ele e refaz o saldo do mês", async () => {
  const user = await createUser();
  await createExpense(user, { installments: 2 });
  const [first] = (await dashboard(user, "2026-01")).expenses;
  const path = `/transactions/expenses/${first.uuid}`;
  const body = { title: "Mercado (Parcela 1/2)", valueInCents: 4000, date: "2026-01-10", categoryId: 2 };

  assert.equal((await call("PUT", path, { token: user.token, body: { ...body, title: "" } })).status, 400);
  assert.equal((await call("PUT", path, { token: user.token, body })).status, 200);

  const january = await dashboard(user, "2026-01");
  assert.deepEqual(january.expenses, [
    {
      uuid: first.uuid,
      title: body.title,
      valueInCents: 4000,
      category: january.expenses[0].category,
      date: "2026-01-10T00:00:00.000Z",
    },
  ]);
  assert.notEqual(january.expenses[0].category.name, first.category.name);
  assert.equal(january.user.balanceInCents, -4000);
  assert.equal((await dashboard(user, "2026-02")).expenses[0].valueInCents, 5000);

  const copy = await prisma.installment.findFirstOrThrow({ where: { expense: { uuid: first.uuid } } });
  assert.deepEqual([copy.title, copy.valueInCents], [body.title, 4000]);
});

test("excluir uma entrada tira só ela e refaz o saldo do mês", async () => {
  const user = await createUser();
  await createEntry(user, { valueInCents: 5000, date: "2026-01-05" });
  await createEntry(user, { valueInCents: 700, date: "2026-01-06" });
  const [, older] = (await dashboard(user, "2026-01")).entries;
  const path = `/transactions/entries/${older.uuid}`;

  assert.equal((await call("DELETE", path, { token: user.token })).status, 200);
  assert.equal((await call("DELETE", path, { token: user.token })).status, 404);

  const january = await dashboard(user, "2026-01");
  assert.deepEqual(january.entries.map((entry: { valueInCents: number }) => entry.valueInCents), [700]);
  assert.equal(january.user.balanceInCents, 700);
});

test("login responde igual para e-mail sem conta e senha errada", async () => {
  const { email } = await createUser();
  const wrongPassword = await login(email, "Errada#2026");
  assert.equal(wrongPassword.status, 401);
  assert.deepEqual(await login("ninguem@teste.com", PASSWORD), wrongPassword);
});

test("parcelas de uma compra no dia 31 fecham o total e caem no último dia do mês", async () => {
  const user = await createUser();
  await createExpense(user, { installments: 3 });
  const months = await Promise.all(["2026-01", "2026-02", "2026-03"].map((month) => dashboard(user, month)));
  assert.deepEqual(
    months.map(({ expenses: [e] }) => [e.date.slice(0, 10), e.valueInCents]),
    [
      ["2026-01-31", 3334],
      ["2026-02-28", 3333],
      ["2026-03-31", 3333],
    ],
  );
});

test("0,10 + 0,20 - 0,30 dá saldo zero, em centavos", async () => {
  const user = await createUser();
  for (const valueInCents of [10, 20]) {
    await createEntry(user, { valueInCents, date: "2026-01-01" });
  }
  await createExpense(user, { valueInCents: 30 });
  const january = await dashboard(user, "2026-01");
  assert.deepEqual(
    january.entries.map((entry: { valueInCents: number; date: string }) => [entry.date.slice(0, 10), entry.valueInCents]),
    [
      ["2026-01-01", 20],
      ["2026-01-01", 10],
    ],
  );
  assert.deepEqual((await dashboard(user, "2026-02")).entries, []);
  assert.deepEqual(january.user, {
    name: "Teste",
    incomeInCents: 30,
    expensesInCents: 30,
    balanceInCents: 0,
  });
});

test("recusa valor quebrado ou acima do teto, 61 parcelas e mais de 5 anos", async () => {
  const user = await createUser();
  const recurring = { isRecurring: true, date: "2026-01-31" };
  assert.equal((await createExpense(user, { valueInCents: 12.5 })).status, 400);
  assert.equal((await createExpense(user, { valueInCents: 1_000_000_001 })).status, 400);
  assert.equal((await createExpense(user, { installments: 61 })).status, 400);
  assert.equal((await createExpense(user, { ...recurring, endDate: "2031-02-01" })).status, 400);

  assert.equal((await createExpense(user, { valueInCents: 1_000_000_000 })).status, 201);
  assert.equal((await createExpense(user, { installments: 60 })).status, 201);
  assert.equal((await createExpense(user, { ...recurring, endDate: "2031-01-31" })).status, 201);
});
