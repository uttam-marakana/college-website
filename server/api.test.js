import { describe, it, expect } from 'vitest';
import uploadHandler from '../api/upload-url.js';
import fileHandler from '../api/file-url.js';

// Minimal stand-ins for the request and response objects used by Vercel functions.
function call(handler, { method = 'POST', headers = {}, body = {} } = {}) {
  return new Promise((resolve) => {
    const res = {
      statusCode: 200,
      status(code) { this.statusCode = code; return this; },
      json(data) { resolve({ status: this.statusCode, data }); return this; },
      end() { resolve({ status: this.statusCode, data: null }); return this; },
    };
    handler({ method, headers, body }, res);
  });
}

describe('upload-url function', () => {
  it('rejects requests that are not POST', async () => {
    expect((await call(uploadHandler, { method: 'GET' })).status).toBe(405);
  });
  it('refuses callers without a sign-in token', async () => {
    const result = await call(uploadHandler, { body: { visibility: 'public', fileName: 'a.png', contentType: 'image/png', size: 10 } });
    expect(result.status).toBe(403);
  });
});

describe('file-url function', () => {
  it('rejects requests that are not POST', async () => {
    expect((await call(fileHandler, { method: 'GET' })).status).toBe(405);
  });
  it('refuses callers without a sign-in token', async () => {
    const result = await call(fileHandler, { body: { path: 'resources/a.pdf' } });
    expect(result.status).toBe(403);
  });
});

import healthHandler from '../api/health.js';

describe('health function', () => {
  it('refuses callers without a sign-in token', async () => {
    const result = await call(healthHandler, { method: 'GET' });
    expect(result.status).toBe(403);
  });
  it('rejects requests that are not GET', async () => {
    expect((await call(healthHandler, { method: 'POST' })).status).toBe(405);
  });
});
