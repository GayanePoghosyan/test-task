function mean(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

let cachedStats = null;
let cachedItems = null;

function computeStats(items) {
  if (!items.length) {
    return { total: 0, averagePrice: 0 };
  }

  return {
    total: items.length,
    averagePrice: mean(items.map((item) => item.price)),
  };
}

function getStats(items) {
  if (items !== cachedItems) {
    cachedStats = computeStats(items);
    cachedItems = items;
  }

  return cachedStats;
}

module.exports = { getStats };
