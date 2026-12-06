/**
 * Talks to the Java Spring Boot backend.
 * The base URL comes from VITE_API_BASE_URL (see .env.example and render.yaml).
 */
const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');

/**
 * Free hosting puts the backend to sleep after ~15 minutes without visitors,
 * and waking up takes about a minute. We "knock on the door" as soon as someone
 * opens the site, so it's usually awake by the time they reach the contact form.
 */
export function wakeServer() {
  fetch(`${API_BASE}/api/health`, { method: 'GET', mode: 'cors' }).catch(() => {
    /* ignore: this is only a warm-up */
  });
}

/**
 * Sends the contact form to POST /api/contact.
 * Resolves with the server's JSON on success (HTTP 201).
 * Rejects with an Error that has .fieldErrors (per-field messages) when validation fails,
 * or a friendly message for every other problem.
 */
export async function submitContact({ name, email, message, website = '' }) {
  // Give a sleeping server up to 90 seconds to wake up before giving up
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);

  let response;
  try {
    response = await fetch(`${API_BASE}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message, website }),
      signal: controller.signal,
    });
  } catch {
    // Network error: server is off, wrong URL, timed out, or CORS blocked the request.
    throw Object.assign(new Error("Couldn't reach the server. Please try again, or email me directly."), {
      fieldErrors: {},
    });
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    /* response had no JSON body */
  }

  if (!response.ok) {
    const messages = {
      400: 'Please check the highlighted fields.',
      429: data?.error || 'Too many messages. Please wait a few minutes and try again.',
    };
    const err = new Error(messages[response.status] || 'Something went wrong. Please try again later.');
    err.fieldErrors = data?.fieldErrors || {};
    throw err;
  }

  return data;
}
