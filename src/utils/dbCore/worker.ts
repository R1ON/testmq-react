import { ItemData, TableName } from '../../types';
import { openDB } from './openDb';

type PutManyMessage = {
  id: string;
  type: 'putMany';
  tableName: TableName;
  data: ItemData[];
};

const putMany = async (tableName: TableName, data: ItemData[], id: string) => {
  const db = await openDB();

  const transaction = db.transaction(tableName, 'readwrite');
  const store = transaction.objectStore(tableName);

  for (const item of data) {
    store.put(item);
  }

  transaction.oncomplete = () => {
    postMessage({ type: 'done', id } );
  };

  const errorHandler = () => {
    postMessage({ type: 'error', id, message: String(transaction.error) });
  };

  transaction.onabort = errorHandler;
  transaction.onerror = errorHandler;
}

self.onmessage = (event: MessageEvent<PutManyMessage>) => {
  const msg = event.data;

  if (msg.type === 'putMany') {
    putMany(msg.tableName, msg.data, msg.id)
      .catch((err) => {
        postMessage({ type: 'error', id: msg.id, message: String(err) } );
      });
  }
};
