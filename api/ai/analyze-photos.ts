import type { IncomingMessage, ServerResponse } from 'http';
import { handleAnalyzePhotos } from '../../server/apiHandlers.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await handleAnalyzePhotos(req, res);
}
