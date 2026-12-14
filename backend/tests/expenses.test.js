require('dotenv').config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

const TEST_DB = 'expense-tracker-test';

beforeAll(async () => {
  // dbName overrides the database name in the URI, so real data is never touched
  await mongoose.connect(process.env.MONGODB_URI, { dbName: TEST_DB });
  // Safety guard: refuse to run against anything that is not a test database
  expect(mongoose.connection.name).toMatch(/test/);
}, 30000);

afterEach(async () => {
  const { collections } = mongoose.connection;
  for (const name of Object.keys(collections)) {
    await collections[name].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

const valid = {
  title: 'Lunch',
  amount: 250,
  category: 'Food',
  date: '2026-12-13',
};

const create = (data = valid) => request(app).post('/api/expenses').send(data);

describe('POST /api/expenses', () => {
  test('creates an expense with valid data', async () => {
    const res = await create();
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: 'Lunch', amount: 250, category: 'Food' });
    expect(res.body._id).toBeDefined();
  });

  test('rejects empty title, negative amount and unknown category', async () => {
    const res = await create({ title: '', amount: -5, category: 'Xyz' });
    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['title', 'amount', 'category']));
  });

  test('rejects zero amount', async () => {
    const res = await create({ ...valid, amount: 0 });
    expect(res.status).toBe(400);
  });

  test('rejects an invalid date', async () => {
    const res = await create({ ...valid, date: 'not-a-date' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/expenses', () => {
  beforeEach(async () => {
    await create({ title: 'Lunch', amount: 250, category: 'Food', date: '2026-12-13' });
    await create({ title: 'Metro', amount: 500, category: 'Transport', date: '2026-12-10' });
    await create({ title: 'Month end', amount: 120, category: 'Food', date: '2026-12-31' });
    await create({ title: 'Next month', amount: 200, category: 'Bills', date: '2027-01-01' });
  });

  test('returns all expenses, newest first', async () => {
    const res = await request(app).get('/api/expenses');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(4);
    expect(res.body[0].title).toBe('Next month');
  });

  test('filters by month and includes the last day, excludes the next month', async () => {
    const res = await request(app).get('/api/expenses?month=2026-12');
    const titles = res.body.map((e) => e.title);
    expect(titles).toContain('Month end');
    expect(titles).not.toContain('Next month');
    expect(res.body).toHaveLength(3);
  });

  test('filters by category', async () => {
    const res = await request(app).get('/api/expenses?category=Food');
    expect(res.body).toHaveLength(2);
    expect(res.body.every((e) => e.category === 'Food')).toBe(true);
  });

  test('combines month and category filters', async () => {
    const res = await request(app).get('/api/expenses?month=2026-12&category=Transport');
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Metro');
  });

  test('rejects a bad month or category', async () => {
    expect((await request(app).get('/api/expenses?month=abc')).status).toBe(400);
    expect((await request(app).get('/api/expenses?category=Xyz')).status).toBe(400);
  });
});

describe('PUT /api/expenses/:id', () => {
  test('updates an expense', async () => {
    const { body } = await create();
    const res = await request(app)
      .put(`/api/expenses/${body._id}`)
      .send({ ...valid, title: 'Lunch at cafe', amount: 300 });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ title: 'Lunch at cafe', amount: 300 });
  });

  test('returns 404 for an unknown id', async () => {
    const id = new mongoose.Types.ObjectId();
    const res = await request(app).put(`/api/expenses/${id}`).send(valid);
    expect(res.status).toBe(404);
  });

  test('returns 400 for an invalid id', async () => {
    const res = await request(app).put('/api/expenses/abc').send(valid);
    expect(res.status).toBe(400);
  });

  test('returns 400 when the update data is invalid', async () => {
    const { body } = await create();
    const res = await request(app).put(`/api/expenses/${body._id}`).send({ ...valid, amount: -1 });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/expenses/:id', () => {
  test('deletes an expense, then returns 404 the second time', async () => {
    const { body } = await create();
    const first = await request(app).delete(`/api/expenses/${body._id}`);
    expect(first.status).toBe(200);
    const second = await request(app).delete(`/api/expenses/${body._id}`);
    expect(second.status).toBe(404);
  });

  test('returns 400 for an invalid id', async () => {
    const res = await request(app).delete('/api/expenses/abc');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/summary', () => {
  beforeEach(async () => {
    await create({ title: 'Lunch', amount: 250, category: 'Food', date: '2026-12-13' });
    await create({ title: 'Metro', amount: 500, category: 'Transport', date: '2026-12-10' });
    await create({ title: 'Dinner', amount: 400, category: 'Food', date: '2026-12-12' });
  });

  test('returns totals and a category breakdown, biggest first', async () => {
    const res = await request(app).get('/api/summary?month=2026-12');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1150);
    expect(res.body.count).toBe(3);
    expect(res.body.byCategory[0]).toEqual({ category: 'Food', total: 650, count: 2 });
    expect(res.body.byCategory[1]).toEqual({ category: 'Transport', total: 500, count: 1 });
    expect(res.body.budget).toBeNull();
    expect(res.body.overBudget).toBe(false);
  });

  test('reports remaining budget and percent used', async () => {
    await request(app).put('/api/budgets/2026-12').send({ limit: 5000 });
    const res = await request(app).get('/api/summary?month=2026-12');
    expect(res.body.budget).toBe(5000);
    expect(res.body.remaining).toBe(3850);
    expect(res.body.percentUsed).toBe(23);
    expect(res.body.overBudget).toBe(false);
  });

  test('flags over budget', async () => {
    await request(app).put('/api/budgets/2026-12').send({ limit: 1000 });
    const res = await request(app).get('/api/summary?month=2026-12');
    expect(res.body.overBudget).toBe(true);
    expect(res.body.remaining).toBe(-150);
  });

  test('returns zeros for a month with no expenses', async () => {
    const res = await request(app).get('/api/summary?month=2026-11');
    expect(res.body.total).toBe(0);
    expect(res.body.count).toBe(0);
    expect(res.body.byCategory).toEqual([]);
  });

  test('requires a valid month', async () => {
    expect((await request(app).get('/api/summary')).status).toBe(400);
    expect((await request(app).get('/api/summary?month=abc')).status).toBe(400);
  });
});

describe('Budgets', () => {
  test('returns null when no budget is set', async () => {
    const res = await request(app).get('/api/budgets/2026-12');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ month: '2026-12', limit: null });
  });

  test('sets and reads a budget', async () => {
    const put = await request(app).put('/api/budgets/2026-12').send({ limit: 5000 });
    expect(put.status).toBe(200);
    const get = await request(app).get('/api/budgets/2026-12');
    expect(get.body).toEqual({ month: '2026-12', limit: 5000 });
  });

  test('updating a budget does not create a duplicate', async () => {
    await request(app).put('/api/budgets/2026-12').send({ limit: 5000 });
    await request(app).put('/api/budgets/2026-12').send({ limit: 2000 });
    const count = await mongoose.connection.collection('budgets').countDocuments({ month: '2026-12' });
    expect(count).toBe(1);
    const get = await request(app).get('/api/budgets/2026-12');
    expect(get.body.limit).toBe(2000);
  });

  test('rejects a negative limit and a bad month', async () => {
    expect((await request(app).put('/api/budgets/2026-12').send({ limit: -5 })).status).toBe(400);
    expect((await request(app).put('/api/budgets/abc').send({ limit: 100 })).status).toBe(400);
  });
});

describe('Other', () => {
  test('health check works', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('unknown routes return 404 JSON', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/not found/i);
  });
});