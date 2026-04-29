import { config } from '../config.js';
import { httpError } from '../utils/httpError.js';

function createRequestBody({ prompt, images = [], stream = false }) {
  return {
    model: config.ollamaModel,
    prompt,
    images: images.length > 0 ? images : undefined,
    stream
  };
}

export async function generateAnswer(payload) {
  const response = await fetch(`${config.ollamaBaseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(createRequestBody({ ...payload, stream: false }))
  });

  if (!response.ok) {
    const text = await response.text();
    throw httpError(response.status, `Ollama request failed: ${text}`);
  }

  const data = await response.json();
  return {
    answer: data.response || '',
    model: data.model,
    done: data.done,
    totalDuration: data.total_duration,
    evalCount: data.eval_count
  };
}

export async function streamAnswer(payload, { onToken, onDone, signal } = {}) {
  const response = await fetch(`${config.ollamaBaseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(createRequestBody({ ...payload, stream: true })),
    signal
  });

  if (!response.ok) {
    const text = await response.text();
    throw httpError(response.status, `Ollama stream failed: ${text}`);
  }

  const decoder = new TextDecoder();
  let buffer = '';
  let fullAnswer = '';

  for await (const chunk of response.body) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (!line.trim()) continue;

      const event = JSON.parse(line);
      if (event.response) {
        fullAnswer += event.response;
        onToken?.(event.response, event);
      }

      if (event.done) {
        onDone?.({ answer: fullAnswer, raw: event });
      }
    }
  }

  return fullAnswer;
}
