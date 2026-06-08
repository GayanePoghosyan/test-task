const express = require('express');
const { NotFound, BadRequest } = require('../errors/api-errors');
const { asyncHandler } = require('../middleware/errorHandler');
const { log } = require('../middleware/logger');
const { readItems, writeItems } = require('../helpers/itemStore');
const {
  parseListQuery,
  filterByQuery,
  paginate,
} = require('../helpers/items');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const { page, limit, q } = parseListQuery(req.query);
  log(`GET /api/items — list (page=${page}, limit=${limit}${q ? `, q=${q}` : ''})`);

  const items = await readItems();
  const filteredItems = filterByQuery(items, q);
  const paginatedItems = paginate(filteredItems, page, limit);

  res.json(paginatedItems);
}));

router.get('/:id', asyncHandler(async (req, res) => {
  log(`GET /api/items/${req.params.id} — fetch by id`);

  const id = parseInt(req.params.id, 10);

  if (!Number.isFinite(id)) {
    throw new BadRequest('Invalid item id');
  }

  const items = await readItems();
  const item = items.find((i) => i.id === id);

  if (!item) {
    throw new NotFound('Item not found');
  }

  res.json(item);
}));

router.post('/', asyncHandler(async (req, res) => {
  const { name, category, price } = req.body;
  log(`POST /api/items — create (name=${name}, category=${category}, price=${price})`);

  if (!name || !category || !price) {
    throw new BadRequest('name, category, and price are required');
  }

  if (Number.isNaN(Number(price))) {
    throw new BadRequest('price must be a number');
  }

  if (price < 0) {
    throw new BadRequest('price must be greater than 0');
  }

  const items = await readItems();
  const nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  const newItem = {
    id: nextId,
    name: String(name),
    category: String(category),
    price: Number(price),
  };

  await writeItems([...items, newItem]);
  log(`POST /api/items — created item id=${newItem.id}`);

  res.status(201).json(newItem);
}));

module.exports = router;
