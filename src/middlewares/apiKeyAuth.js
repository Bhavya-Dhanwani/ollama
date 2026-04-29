import { config } from '../config.js';

export function apiKeyAuth(req, res, next) {
  const authHeader = req.get('authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const providedKey = req.get('x-api-key') || bearerToken;

  if (!providedKey || providedKey !== config.apiSecretKey) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  next();
}
