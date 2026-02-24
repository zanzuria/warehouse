const STORAGE_PREFIX = "warehouse-demo-";

const KEYS = {
  products: `${STORAGE_PREFIX}products`,
  stockEntries: `${STORAGE_PREFIX}stock-entries`,
};

async function initializeFromJson(key, url) {
  if (localStorage.getItem(key)) return;
  const response = await fetch(url);
  const data = await response.json();
  localStorage.setItem(key, JSON.stringify(data));
}

export async function initDemoData() {
  await Promise.all([
    initializeFromJson(KEYS.products, "data/products.json"),
    initializeFromJson(KEYS.stockEntries, "data/stock-entries.json"),
  ]);
}

export function getProducts() {
  return JSON.parse(localStorage.getItem(KEYS.products) || "[]");
}

export function saveProducts(products) {
  localStorage.setItem(KEYS.products, JSON.stringify(products));
}

export function getStockEntries() {
  return JSON.parse(localStorage.getItem(KEYS.stockEntries) || "[]");
}

export function saveStockEntries(entries) {
  localStorage.setItem(KEYS.stockEntries, JSON.stringify(entries));
}

export function nextId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function exportAllDemoData() {
  const tables = {};

  Object.keys(localStorage)
    .filter((key) => key.startsWith(STORAGE_PREFIX))
    .sort()
    .forEach((key) => {
      tables[key] = JSON.parse(localStorage.getItem(key) || "null");
    });

  return {
    app: "warehouse-demo",
    version: 1,
    exportedAt: new Date().toISOString(),
    tables,
  };
}

export function importAllDemoData(backup) {
  if (!backup || typeof backup !== "object" || typeof backup.tables !== "object") {
    throw new Error("Invalid JSON file format");
  }

  Object.keys(localStorage)
    .filter((key) => key.startsWith(STORAGE_PREFIX))
    .forEach((key) => localStorage.removeItem(key));

  Object.entries(backup.tables).forEach(([key, value]) => {
    if (key.startsWith(STORAGE_PREFIX)) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  });
}
