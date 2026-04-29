import dotenv from 'dotenv';

dotenv.config();

const apiSecretKey = process.env.API_SECRET_KEY?.trim();
const placeholderSecrets = new Set([
  'change-this-long-random-secret',
  'replace-this-with-a-long-random-secret',
  'your-secret'
]);

if (!apiSecretKey || placeholderSecrets.has(apiSecretKey)) {
  throw new Error('API_SECRET_KEY is required. Set a real secret in .env before starting the server.');
}

export const config = {
  port: Number(process.env.PORT || 3000),
  apiSecretKey,
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434',
  ollamaModel: process.env.OLLAMA_MODEL || 'gemma4:e4b',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  maxImageSizeMb: Number(process.env.MAX_IMAGE_SIZE_MB || 10)
};
