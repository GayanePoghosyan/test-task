const fsp = require('fs').promises;
const path = require('path');

let dataPath = path.join(__dirname, '../../../data/items.json');
let itemsCache = null;
let loadPromise = null;

async function readItems() {
  if (itemsCache) return itemsCache;

  if (!loadPromise) {
    loadPromise = fsp.readFile(dataPath, 'utf8')
      .then((raw) => {
        itemsCache = JSON.parse(raw);
        return itemsCache;
      })
      .finally(() => {
        loadPromise = null;
      });
  }

  return loadPromise;
}

async function writeItems(items) {
  itemsCache = items;
  await fsp.writeFile(dataPath, JSON.stringify(items, null, 2), 'utf8');
}

function setDataPath(newPath) {
  dataPath = newPath;
  itemsCache = null;
  loadPromise = null;
}

module.exports = { readItems, writeItems, setDataPath };
