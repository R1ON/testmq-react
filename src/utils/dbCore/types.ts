export type IndexedDbWorkerResponse =
  | { type: 'done'; id: string }
  | { type: 'error'; id: string; message: string };
