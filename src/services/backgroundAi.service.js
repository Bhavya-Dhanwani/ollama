import { sendCallback } from './callback.service.js';
import { createJob, updateJob } from './jobStore.service.js';
import { generateAnswer } from './ollama.service.js';

export function startBackgroundJob(payload) {
  const job = createJob(payload);

  runJob(job).catch((error) => {
    console.error(`Background job ${job.id} crashed`, error);
  });

  return job;
}

async function runJob(job) {
  updateJob(job.id, { status: 'running' });

  try {
    const result = await generateAnswer({
      prompt: job.prompt,
      images: job.images
    });

    const completedJob = updateJob(job.id, {
      status: 'completed',
      answer: result.answer,
      result
    });

    await sendCallback(job.callbackUrl, {
      jobId: job.id,
      status: completedJob.status,
      answer: completedJob.answer,
      result: completedJob.result
    });
  } catch (error) {
    const failedJob = updateJob(job.id, {
      status: 'failed',
      error: error.message
    });

    try {
      await sendCallback(job.callbackUrl, {
        jobId: job.id,
        status: failedJob.status,
        error: failedJob.error
      });
    } catch (callbackError) {
      updateJob(job.id, { callbackError: callbackError.message });
    }
  }
}
