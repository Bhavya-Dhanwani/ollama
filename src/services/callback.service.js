export async function sendCallback(callbackUrl, payload) {
  if (!callbackUrl) return;

  const response = await fetch(callbackUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Callback failed with ${response.status}: ${text}`);
  }
}
