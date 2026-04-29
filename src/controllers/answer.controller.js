import { streamAnswer } from '../services/ollama.service.js';
import { buildAiPayload } from '../utils/requestPayload.js';

export async function stream(req, res, next) {
  const abortController = new AbortController();

  req.on('close', () => {
    abortController.abort();
  });

  try {
    const payload = buildAiPayload(req);

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    await streamAnswer(payload, {
      signal: abortController.signal,
      onToken: (token) => {
        res.write(`data: ${JSON.stringify({ token })}\n\n`);
      },
      onDone: ({ answer }) => {
        res.write(`event: done\ndata: ${JSON.stringify({ answer })}\n\n`);
        res.end();
      }
    });
  } catch (error) {
    if (error.name === 'AbortError') return;

    if (!res.headersSent) {
      return next(error);
    }

    res.write(`event: error\ndata: ${JSON.stringify({ error: error.message })}\n\n`);
    res.end();
  }
}
