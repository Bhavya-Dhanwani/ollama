import { httpError } from './httpError.js';

function stripDataUrlPrefix(value) {
  return value.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
}

export function buildAiPayload(req) {
  const prompt = req.body?.prompt || req.body?.message || req.body?.text;
  const jsonImages = Array.isArray(req.body?.images) ? req.body.images : [];
  const uploadedImages = (req.files || []).map((file) => file.buffer.toString('base64'));
  const images = [...jsonImages.map(stripDataUrlPrefix), ...uploadedImages];

  if (!prompt || typeof prompt !== 'string') {
    throw httpError(400, 'A text prompt is required');
  }

  return {
    prompt,
    images,
    callbackUrl: req.body?.callbackUrl
  };
}
