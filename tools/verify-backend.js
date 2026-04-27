#!/usr/bin/env node

const backendUrl = process.env.BACKEND_URL;
if (!backendUrl) {
  console.error('BACKEND_URL env not set');
  process.exit(2);
}

const url = `${backendUrl.replace(/\/$/, '')}/api/token?room=test-room&user=ci-user`;

(async () => {
  try {
    console.log('Requesting token from', url);
    const res = await fetch(url);
    if (!res.ok) {
      console.error('Token request failed', res.status);
      const text = await res.text().catch(()=>undefined);
      if (text) console.error(text);
      process.exit(1);
    }
    const data = await res.json();
    if (data && data.token) {
      console.log('Token fetched OK');
      process.exit(0);
    }
    console.error('No token in response');
    process.exit(1);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
