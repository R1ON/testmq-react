import { TableName } from '../../types';

const DB_NAME = 'testmq-react';
const DB_VERSION = 1;

export const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;

      if (!db.objectStoreNames.contains(TableName.TEMPERATURE)) {
        db.createObjectStore(TableName.TEMPERATURE, { keyPath: 't' });
      }

      if (!db.objectStoreNames.contains(TableName.PRECIPITATION)) {
        db.createObjectStore(TableName.PRECIPITATION, { keyPath: 't' });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
