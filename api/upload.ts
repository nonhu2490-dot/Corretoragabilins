import type { IncomingMessage, ServerResponse } from 'http';
import { handleUpload } from '../server/apiHandlers.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await handleUpload(req, res);
}
