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

Before starting the server, set a real secret in `.env`:

```env
API_SECRET_KEY=replace-this-with-a-long-random-secret
```

`API_SECRET_KEY` is compulsory. The server will not start without it, and every API request must include the same secret. Without the secret you cannot call any protected API route.

Make sure Ollama is already running locally and the model exists:

```bash
ollama pull gemma4:e4b
ollama serve
```

## Authentication

Send your secret key with every request. Use either the `x-api-key` header:

```http
x-api-key: your-secret
```

or the `Authorization` bearer token header:

```http
Authorization: Bearer your-secret
```

All API routes are protected. Missing, empty, or wrong secrets return `401 Unauthorized`.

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

## Client Examples

Use the same secret from your server `.env` in each client request.

### JavaScript

```js
const response = await fetch('http://localhost:3000/ai', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': 'your-secret'
  },
  body: JSON.stringify({
    prompt: 'Explain JavaScript promises in simple words'
  })
});

const data = await response.json();
console.log(data);
```

### Python

```python
import requests

response = requests.post(
    'http://localhost:3000/ai',
    headers={
        'Content-Type': 'application/json',
        'x-api-key': 'your-secret',
    },
    json={
        'prompt': 'Explain Python decorators in simple words',
    },
)

print(response.json())
```

### PHP

```php
<?php

$payload = json_encode([
    'prompt' => 'Explain PHP arrays in simple words',
]);

$ch = curl_init('http://localhost:3000/ai');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'x-api-key: your-secret',
    ],
    CURLOPT_POSTFIELDS => $payload,
]);

$response = curl_exec($ch);
curl_close($ch);

echo $response;
```

### Node.js

```js
const response = await fetch('http://localhost:3000/ai', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer your-secret'
  },
  body: JSON.stringify({
    prompt: 'Write a short product description'
  })
});

console.log(await response.json());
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
