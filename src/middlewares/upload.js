import multer from 'multer';
import { config } from '../config.js';

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: config.maxImageSizeMb * 1024 * 1024,
    files: 5
  },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image uploads are allowed'));
    }

    cb(null, true);
  }
});
