const fs = require('fs').promises;
const os = require('os');
const path = require('path');
const request = require('supertest');

const TEST_ITEMS = [
  { id: 1, name: 'Laptop Pro', category: 'Electronics', price: 2499 },
  { id: 2, name: 'Noise Cancelling Headphones', category: 'Electronics', price: 399 },
  { id: 3, name: 'Ergonomic Chair', category: 'Furniture', price: 799 },
];

let tempFile;
let app;

beforeAll(async () => {
  tempFile = path.join(os.tmpdir(), `items-test-${Date.now()}.json`);
  await fs.writeFile(tempFile, JSON.stringify(TEST_ITEMS, null, 2));

  jest.resetModules();
  const { setDataPath } = require('../helpers/itemStore');
  setDataPath(tempFile);
  app = require('../app');
});

afterAll(async () => {
  await fs.unlink(tempFile).catch(() => {});
});

describe('GET /api/items', () => {
  it('returns paginated items', async () => {
    const res = await request(app).get('/api/items?page=1&limit=2');

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(2);
    expect(res.body.total).toBe(3);
    expect(res.body.page).toBe(1);
    expect(res.body.limit).toBe(2);
    expect(res.body.totalPages).toBe(2);
  });

  it('filters items by search query', async () => {
    const res = await request(app).get('/api/items?q=laptop');

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].name).toBe('Laptop Pro');
    expect(res.body.total).toBe(1);
  });

  it('returns empty results when search has no matches', async () => {
    const res = await request(app).get('/api/items?q=nonexistent');

    expect(res.status).toBe(200);
    expect(res.body.items).toEqual([]);
    expect(res.body.total).toBe(0);
  });
});

describe('GET /api/items/:id', () => {
  it('returns a single item by id', async () => {
    const res = await request(app).get('/api/items/2');

    expect(res.status).toBe(200);
    expect(res.body).toEqual(TEST_ITEMS[1]);
  });

  it('returns 404 when item is not found', async () => {
    const res = await request(app).get('/api/items/999');

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
    expect(res.body.message).toBe('Item not found');
  });

  it('returns 400 for an invalid id', async () => {
    const res = await request(app).get('/api/items/not-a-number');

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('BAD_REQUEST');
    expect(res.body.message).toBe('Invalid item id');
  });
});

describe('POST /api/items', () => {
  it('creates a new item', async () => {
    const payload = { name: 'Standing Desk', category: 'Furniture', price: 1199 };
    const res = await request(app).post('/api/items').send(payload);

    expect(res.status).toBe(201);
    expect(res.body.name).toBe(payload.name);
    expect(res.body.category).toBe(payload.category);
    expect(res.body.price).toBe(payload.price);
    expect(res.body.id).toBeDefined();

    const list = await request(app).get('/api/items');
    expect(list.body.total).toBe(4);
  });

  it('returns 400 when required fields are missing', async () => {
    const res = await request(app).post('/api/items').send({ name: 'Incomplete' });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('BAD_REQUEST');
    expect(res.body.message).toBe('name, category, and price are required');
  });

  it('returns 400 when price is not a number', async () => {
    const res = await request(app).post('/api/items').send({
      name: 'Desk',
      category: 'Furniture',
      price: 'not-a-number',
    });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('BAD_REQUEST');
    expect(res.body.message).toBe('price must be a number');
  });

  it('returns 400 when price is negative', async () => {
    const res = await request(app).post('/api/items').send({
      name: 'Desk',
      category: 'Furniture',
      price: -10,
    });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('BAD_REQUEST');
    expect(res.body.message).toBe('price must be greater than 0');
  });
});
