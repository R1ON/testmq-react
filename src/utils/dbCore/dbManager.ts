import { openDB } from './openDb';
import { ItemData, TableName } from '../../types';
import { IndexedDbWorkerResponse } from './types';

export class IndexedDbManager {
  private worker: Worker | null = null;
  private pending = new Map<
    string,
    { resolve: VoidFunction; reject: (error: unknown) => void }
  >();

  public getAllRows = async (tableName: TableName): Promise<ItemData[]> => {
    const db = await openDB();

    const transaction = db.transaction(tableName, 'readonly');
    const store = transaction.objectStore(tableName);

    return new Promise((resolve, reject) => {
      const req = store.getAll();

      req.onsuccess = () => resolve(req.result);
      req.onerror  = () => reject(req.error);
    });
  }

  public putMany = async (tableName: TableName, data: ItemData[]): Promise<void> => {
    if (!data.length) return;

    const worker = this.startWorker();
    const id = crypto.randomUUID();

    return new Promise<void>((resolve, reject) => {
      this.pending.set(id, { resolve, reject });

      worker.postMessage({ type: 'putMany', id, tableName, data });
    });
  };

  public getRange = async (
    tableName: TableName,
    from?: string,
    to?: string,
  ): Promise<ItemData[]> => {
    const db = await openDB();
    const transaction = db.transaction(tableName);
    const store = transaction.objectStore(tableName);

    let range: IDBKeyRange | null = null;

    if (from && to) range = IDBKeyRange.bound(from, to);
    else if (from)  range = IDBKeyRange.lowerBound(from);
    else if (to)    range = IDBKeyRange.upperBound(to);

    return new Promise((resolve, reject) => {
      const req = store.getAll(range);

      req.onsuccess = () => resolve(req.result);
      req.onerror  = () => reject(req.error);
    });
  }

  private startWorker() {
    if (this.worker) return this.worker;

    this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });

    this.worker.onmessage = (event: MessageEvent<IndexedDbWorkerResponse>) => {
      const msg = event.data;
      const record = msg && this.pending.get(msg.id);

      if (!record) return;

      if (msg.type === 'done') {
        record.resolve();
      }
      else if (msg.type === 'error') {
        record.reject(new Error(msg.message));
      }

      this.pending.delete(msg.id);
    };

    return this.worker;
  }
}

export const indexedDbInstance = new IndexedDbManager();
