import { Router } from 'express';
import { answer, createAiJob, getAiJob } from '../controllers/ai.controller.js';
import { upload } from '../middlewares/upload.js';

const router = Router();

router.post('/', upload.any(), answer);
router.post('/jobs', upload.any(), createAiJob);
router.get('/jobs/:jobId', getAiJob);

export default router;
