const express = require('express');
const { asyncHandler } = require('../middleware/errorHandler');
const { log } = require('../middleware/logger');
const { readItems } = require('../helpers/itemStore');
const { getStats } = require('../helpers/stats');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  log('GET /api/stats — compute stats');

  const items = await readItems();
  const stats = getStats(items);

  res.json(stats);
}));

module.exports = router;
