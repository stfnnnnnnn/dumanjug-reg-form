// V8 ADDED: API route tests for request body size enforcement.
// Verifies that oversized requests are rejected even when Content-Length
// is missing or reports a smaller size than the actual request body.

import test from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../app/api/applications/route.js';

const MAX_REQUEST_BODY_BYTES = 65_536;

// V8 ADDED: Create a request stream with a controlled Content-Length header.
function createRequest(bodySize, contentLength) {
  const body = new Uint8Array(bodySize).fill(65);


  // V8 UPDATED: Provide matching Origin and Host headers to pass origin validation.
  const headers = {
    'content-type': 'application/json',
    origin: 'http://localhost',
    host: 'localhost',
  };

 if (contentLength !== null) {
    headers['content-length'] = String(contentLength);``
  }

  return new Request('http://localhost/api/applications', {
    method: 'POST',
    headers,
    body: new ReadableStream({
      start(controller) {
        controller.enqueue(body);
        controller.close();
      },
    }),
    duplex: 'half',
  });
}

// V8 ADDED: Verify that oversized request bodies are rejected even when
// the Content-Length header is missing.
test('POST rejects oversized body when Content-Length is missing', async () => {
  const request = createRequest(MAX_REQUEST_BODY_BYTES + 1, null);

  const response = await POST(request);
  const result = await response.json();

  assert.equal(response.status, 413);
  assert.equal(result.code, 'PAYLOAD_TOO_LARGE');
});

test('POST rejects oversized body when Content-Length is inaccurate', async () => {
  const request = createRequest(MAX_REQUEST_BODY_BYTES + 1, 100);

  const response = await POST(request);
  const result = await response.json();

  assert.equal(response.status, 413);
  assert.equal(result.code, 'PAYLOAD_TOO_LARGE');
});