# Ollama AI Server

Express server that talks to a local Ollama instance. It supports:

- `POST /ai` for normal text/image answers.
- `POST /ai/jobs` for background answers that keep running after the client closes the site.
- `GET /ai/jobs/:jobId` to poll background job status.
- `POST /answer/stream` for streamed AI responses.
- API key protection on every API route.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Make sure Ollama is already running locally and the model exists:

```bash
ollama pull gemma4:e4b
ollama serve
```

## Authentication

Send your secret key with every request:

```http
x-api-key: your-secret
```

or:

```http
Authorization: Bearer your-secret
```

## Normal Answer

```bash
curl -X POST http://localhost:3000/ai \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-secret" \
  -d "{\"prompt\":\"Explain Node.js in one paragraph\"}"
```

## Image + Text Answer

Use multipart form data:

```bash
curl -X POST http://localhost:3000/ai \
  -H "x-api-key: your-secret" \
  -F "prompt=What is in this image?" \
  -F "image=@./photo.jpg"
```

You can also send JSON with `images` as base64 strings:

```json
{
  "prompt": "Describe this",
  "images": ["base64-image-without-data-url-prefix"]
}
```

## Background Job

Use this when the visitor may close the browser. The server starts the Ollama request, stores the result in memory, and optionally sends the result to your callback URL.

```bash
curl -X POST http://localhost:3000/ai/jobs \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-secret" \
  -d "{\"prompt\":\"Write a short poem\",\"callbackUrl\":\"https://your-site.com/api/ai-callback\"}"
```

Poll:

```bash
curl http://localhost:3000/ai/jobs/JOB_ID -H "x-api-key: your-secret"
```

For production, replace the in-memory job store with Redis, a database, or a durable queue.

## Streaming Answer

```bash
curl -N -X POST http://localhost:3000/answer/stream \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-secret" \
  -d "{\"prompt\":\"Tell me a story in 5 lines\"}"
```
