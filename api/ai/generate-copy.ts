import type { IncomingMessage, ServerResponse } from 'http';
import { handleGenerateCopy } from '../../server/apiHandlers.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await handleGenerateCopy(req, res);
}
