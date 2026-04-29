import { startBackgroundJob } from '../services/backgroundAi.service.js';
import { getJob } from '../services/jobStore.service.js';
import { generateAnswer } from '../services/ollama.service.js';
import { httpError } from '../utils/httpError.js';
import { buildAiPayload } from '../utils/requestPayload.js';

export async function answer(req, res, next) {
  try {
    const payload = buildAiPayload(req);
    const result = await generateAnswer(payload);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function createAiJob(req, res, next) {
  try {
    const payload = buildAiPayload(req);
    const job = startBackgroundJob(payload);

    res.status(202).json({
      jobId: job.id,
      status: job.status,
      statusUrl: `/ai/jobs/${job.id}`
    });
  } catch (error) {
    next(error);
  }
}

export function getAiJob(req, res, next) {
  try {
    const job = getJob(req.params.jobId);
    if (!job) throw httpError(404, 'Job not found');

    res.json(job);
  } catch (error) {
    next(error);
  }
}
