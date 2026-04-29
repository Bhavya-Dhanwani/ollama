import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 3000),
  apiSecretKey: process.env.API_SECRET_KEY || 'change-this-long-random-secret',
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434',
  ollamaModel: process.env.OLLAMA_MODEL || 'gemma4:e4b',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  maxImageSizeMb: Number(process.env.MAX_IMAGE_SIZE_MB || 10)
};
