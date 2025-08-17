// cache.js-->backend

// Very small in-memory LRU (size-limited)
const MAX_ITEMS = 200;
const store = new Map();

export function getCache(key) {
  if (!store.has(key)) return null;
  const val = store.get(key);
  // refresh LRU
  store.delete(key);
  store.set(key, val);
  return val;
}

export function setCache(key, value) {
  if (store.size >= MAX_ITEMS) {
    // delete oldest
    const firstKey = store.keys().next().value;
    store.delete(firstKey);
  }
  store.set(key, value);
}
