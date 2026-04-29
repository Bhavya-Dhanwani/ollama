import crypto from 'crypto';

const jobs = new Map();

export function createJob({ prompt, images, callbackUrl }) {
  const id = crypto.randomUUID();
  const job = {
    id,
    status: 'queued',
    prompt,
    images,
    callbackUrl,
    answer: null,
    error: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  jobs.set(id, job);
  return job;
}

export function updateJob(id, patch) {
  const currentJob = jobs.get(id);
  if (!currentJob) return null;

  const nextJob = {
    ...currentJob,
    ...patch,
    updatedAt: new Date().toISOString()
  };

  jobs.set(id, nextJob);
  return nextJob;
}

export function getJob(id) {
  return jobs.get(id) || null;
}
