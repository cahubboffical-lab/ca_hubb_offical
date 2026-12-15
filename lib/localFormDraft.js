// IndexedDB preserves File objects without uploading drafts to the server.
async function access(key, operation, value) {
  if (!globalThis.indexedDB) throw new Error('Browser draft storage unavailable');
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open('cahubb-local-form-drafts', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('drafts');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction('drafts', operation === 'get' ? 'readonly' : 'readwrite');
      const store = transaction.objectStore('drafts');
      const request = operation === 'get' ? store.get(key) : operation === 'delete' ? store.delete(key) : store.put(value, key);
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally { db.close(); }
}
export const readDraft = key => access(key, 'get');
export const saveDraft = (key, value) => access(key, 'put', value);
export const deleteDraft = key => access(key, 'delete');
