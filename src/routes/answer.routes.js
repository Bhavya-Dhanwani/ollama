import { Router } from 'express';
import { stream } from '../controllers/answer.controller.js';
import { upload } from '../middlewares/upload.js';

const router = Router();

router.post('/stream', upload.any(), stream);

export default router;
