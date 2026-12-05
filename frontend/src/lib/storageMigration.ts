// One-time move of browser storage keys from the old `sgw-` prefix (inherited
// template) to `japa-`, so visitors keep their cart, language and guest-order
// tokens after the rename. Safe to delete a few months after release.
const OLD = 'sgw-'
const NEW = 'japa-'

function migrate(storage: Storage) {
  const keys: string[] = []
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i)
    if (k?.startsWith(OLD)) keys.push(k)
  }
  for (const k of keys) {
    const target = NEW + k.slice(OLD.length)
    const value = storage.getItem(k)
    if (value !== null && storage.getItem(target) === null) storage.setItem(target, value)
    storage.removeItem(k)
  }
}

if (typeof window !== 'undefined') {
  try { migrate(window.localStorage) } catch { /* storage unavailable */ }
  try { migrate(window.sessionStorage) } catch { /* storage unavailable */ }
}

export {}
