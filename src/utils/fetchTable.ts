import { indexedDbInstance } from './dbCore/dbManager';
import { ItemData, TableName } from '../types';

/**
 * Request for data
 * @param url request
 * @returns data
 */
export async function getData<T>(url: string): Promise<T[]> {
  const res = await fetch(url);

  if (res.ok) {
    return await res.json();
  }

  throw new Error();
}

export const fetchTable = async (tableName: TableName) => {
  const result = await indexedDbInstance.getAllRows(tableName);
  if (result.length) return result;

  const fromServer = await getData<ItemData>(`../data/${tableName}.json`);
  await indexedDbInstance.putMany(tableName, fromServer);

  return fromServer;
}
