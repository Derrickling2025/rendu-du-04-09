const fs = require('fs-extra');
const path = require('path');

const catalogPath = path.join(__dirname, '../storage/catalog.json');

async function readCatalog() {
  const exists = await fs.pathExists(catalogPath);
  if (!exists) {
    await fs.ensureFile(catalogPath);
    await fs.writeJson(catalogPath, [], { spaces: 2 });
  }
  return fs.readJson(catalogPath);
}

async function writeCatalog(data) {
  return fs.writeJson(catalogPath, data, { spaces: 2 });
}

async function addItem(item) {
  const list = await readCatalog();
  list.push(item);
  await writeCatalog(list);
  return item;
}

async function updateItem(id, patch) {
  const list = await readCatalog();
  const i = list.findIndex(it => it.id === id);
  if (i === -1) return null;
  list[i] = { ...list[i], ...patch };
  await writeCatalog(list);
  return list[i];
}

async function removeItem(id) {
  const list = await readCatalog();
  const idx = list.findIndex(it => it.id === id);
  if (idx === -1) return false;
  const [removed] = list.splice(idx, 1);
  await writeCatalog(list);
  return removed;
}

async function getItem(id) {
  const list = await readCatalog();
  return list.find(it => it.id === id) || null;
}

module.exports = { readCatalog, writeCatalog, addItem, updateItem, removeItem, getItem, catalogPath };