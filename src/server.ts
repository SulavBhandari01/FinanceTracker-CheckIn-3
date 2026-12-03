import 'dotenv/config';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import express from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from './lib/prisma.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler } from './middleware/errors.js';

const app = express();
app.use(cors());
app.use(express.json());

const dateSchema = z.coerce.date();
const moneySchema = z.coerce.number().positive();
const categorySchema = z.object({ name: z.string().trim().min(1).max(60), type: z.enum(['INCOME', 'EXPENSE']) });
const transactionSchema = z.object({
  categoryId: z.string().uuid(), currencyCode: z.string().length(3).toUpperCase(), exchangeRateId: z.string().uuid().optional(),
  amount: moneySchema, baseAmount: moneySchema, transactionDate: dateSchema, description: z.string().trim().max(500).optional(),
});
const budgetSchema = z.object({
  categoryId: z.string().uuid(), currencyCode: z.string().length(3).toUpperCase(),
  month: dateSchema, limitAmount: moneySchema,
});
const usernameSchema = z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/, 'Username may contain only letters, numbers, and underscores');
const authSchema = z.object({ email: z.email(), password: z.string().min(8).max(128) });
const registerSchema = authSchema.extend({ username: usernameSchema, name: z.string().trim().min(1).max(100).optional() });

const publicUser = { id: true, name: true, username: true, email: true, baseCurrency: true } as const;
const jwtSecret = () => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
  return process.env.JWT_SECRET;
};
const tokenFor = (id: string) => jwt.sign({ sub: id }, jwtSecret(), { expiresIn: '7d' });
const userId = (req: express.Request) => req.userId as string;

app.get('/', (_req, res) => res.json({ name: 'Finance Tracker API', status: 'running', health: '/health' }));
app.get('/health', (_req, res) => res.json({ ok: true }));

app.post('/api/auth/register', async (req, res) => {
  const input = registerSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(input.password, 12);
  const normalizedUsername = input.username.toLowerCase();
  const user = await prisma.user.create({ data: { name: input.name ?? input.username, username: normalizedUsername, email: input.email.toLowerCase(), passwordHash }, select: publicUser });
  return res.status(201).json({ user, token: tokenFor(user.id) });
});

app.post('/api/auth/login', async (req, res) => {
  const input = authSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) return res.status(401).json({ error: 'Invalid email or password' });
  return res.json({ user: { id: user.id, name: user.name, username: user.username, email: user.email, baseCurrency: user.baseCurrency }, token: tokenFor(user.id) });
});

app.use('/api', requireAuth);

app.get('/api/auth/me', async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: userId(req) }, select: publicUser });
  if (!user) return res.status(401).json({ error: 'User not found' });
  return res.json({ user });
});

app.get('/api/categories', async (req, res) => {
  const categories = await prisma.category.findMany({ where: { userId: userId(req) }, orderBy: [{ type: 'asc' }, { name: 'asc' }] });
  return res.json(categories);
});

app.post('/api/categories', async (req, res) => {
  const input = categorySchema.parse(req.body);
  const category = await prisma.category.create({ data: { ...input, userId: userId(req) } });
  return res.status(201).json(category);
});

app.get('/api/currencies', async (_req, res) => res.json(await prisma.currency.findMany({ orderBy: { code: 'asc' } })));

app.post('/api/exchange-rates', async (req, res) => {
  const input = z.object({ fromCurrency: z.string().length(3).toUpperCase(), toCurrency: z.string().length(3).toUpperCase(), rate: z.coerce.number().positive(), effectiveDate: dateSchema }).parse(req.body);
  const rate = await prisma.exchangeRate.create({ data: { ...input, userId: userId(req) } });
  return res.status(201).json(rate);
});

app.get('/api/transactions', async (req, res) => {
  const query = z.object({ from: dateSchema.optional(), to: dateSchema.optional(), categoryId: z.string().uuid().optional() }).parse(req.query);
  const transactions = await prisma.transaction.findMany({
    where: { userId: userId(req), categoryId: query.categoryId, transactionDate: { gte: query.from, lte: query.to } },
    include: { category: true, currency: true, exchangeRate: true }, orderBy: { transactionDate: 'desc' },
  });
  return res.json(transactions);
});

app.post('/api/transactions', async (req, res) => {
  const input = transactionSchema.parse(req.body);
  const uid = userId(req);
  const [category, currency, rate] = await Promise.all([
    prisma.category.findFirst({ where: { id: input.categoryId, userId: uid } }),
    prisma.currency.findUnique({ where: { code: input.currencyCode } }),
    input.exchangeRateId ? prisma.exchangeRate.findFirst({ where: { id: input.exchangeRateId, userId: uid } }) : Promise.resolve(null),
  ]);
  if (!category) return res.status(400).json({ error: 'Category does not belong to this user' });
  if (!currency) return res.status(400).json({ error: 'Unsupported currency' });
  if (input.exchangeRateId && !rate) return res.status(400).json({ error: 'Exchange rate does not belong to this user' });
  const transaction = await prisma.transaction.create({ data: { ...input, userId: uid } });
  return res.status(201).json(transaction);
});

app.put('/api/transactions/:id', async (req, res) => {
  const input = transactionSchema.parse(req.body);
  const uid = userId(req);
  const [existing, category, currency, rate] = await Promise.all([
    prisma.transaction.findFirst({ where: { id: req.params.id, userId: uid } }),
    prisma.category.findFirst({ where: { id: input.categoryId, userId: uid } }),
    prisma.currency.findUnique({ where: { code: input.currencyCode } }),
    input.exchangeRateId ? prisma.exchangeRate.findFirst({ where: { id: input.exchangeRateId, userId: uid } }) : Promise.resolve(null),
  ]);
  if (!existing) return res.status(404).json({ error: 'Transaction not found' });
  if (!category) return res.status(400).json({ error: 'Category does not belong to this user' });
  if (!currency) return res.status(400).json({ error: 'Unsupported currency' });
  if (input.exchangeRateId && !rate) return res.status(400).json({ error: 'Exchange rate does not belong to this user' });
  const transaction = await prisma.transaction.update({ where: { id: existing.id }, data: input });
  return res.json(transaction);
});

app.delete('/api/transactions/:id', async (req, res) => {
  const result = await prisma.transaction.deleteMany({ where: { id: req.params.id, userId: userId(req) } });
  if (result.count === 0) return res.status(404).json({ error: 'Transaction not found' });
  return res.status(204).send();
});

app.get('/api/budgets', async (req, res) => {
  const month = req.query.month ? dateSchema.parse(req.query.month) : undefined;
  const budgets = await prisma.budget.findMany({ where: { userId: userId(req), month }, include: { category: true, currency: true }, orderBy: { month: 'desc' } });
  return res.json(budgets);
});

app.post('/api/budgets', async (req, res) => {
  const input = budgetSchema.parse(req.body);
  const uid = userId(req);
  const [category, currency] = await Promise.all([
    prisma.category.findFirst({ where: { id: input.categoryId, userId: uid, type: 'EXPENSE' } }),
    prisma.currency.findUnique({ where: { code: input.currencyCode } }),
  ]);
  if (!category) return res.status(400).json({ error: 'Budget category must be this user’s expense category' });
  if (!currency) return res.status(400).json({ error: 'Unsupported currency' });
  const budget = await prisma.budget.create({ data: { ...input, userId: uid } });
  return res.status(201).json(budget);
});

app.get('/api/reports/monthly', async (req, res) => {
  const month = dateSchema.parse(req.query.month);
  const start = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), 1));
  const end = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1));
  const rows = await prisma.transaction.groupBy({ by: ['categoryId'], where: { userId: userId(req), transactionDate: { gte: start, lt: end } }, _sum: { baseAmount: true }, _count: { id: true } });
  const categoryIds = rows.map((row) => row.categoryId);
  const categories = await prisma.category.findMany({ where: { userId: userId(req), id: { in: categoryIds } }, select: { id: true, name: true, type: true } });
  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  return res.json(rows.map((row) => ({ ...row, category: categoryMap.get(row.categoryId) })));
});

app.use(errorHandler);

const port = Number(process.env.PORT ?? 3000);
if (!process.env.VERCEL) {
  app.listen(port, () => console.log(`Finance Tracker API listening on http://localhost:${port}`));
}

export default app;
