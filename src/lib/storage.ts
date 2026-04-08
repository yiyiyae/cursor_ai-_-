import localforage from 'localforage'

export const stores = {
  meta: localforage.createInstance({ name: 'intern-manager', storeName: 'meta' }),
  blobs: localforage.createInstance({ name: 'intern-manager', storeName: 'blobs' }),
  data: localforage.createInstance({ name: 'intern-manager', storeName: 'data' }),
}

export async function listKeys(store: keyof typeof stores) {
  const keys: string[] = []
  await stores[store].iterate((_v, key) => {
    keys.push(String(key))
  })
  return keys
}

