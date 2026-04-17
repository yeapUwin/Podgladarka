import { describe, expect, it } from 'vitest';
import { createRequestAssembler } from '../../../src/background/requestAssembler';

describe('request assembler', () => {
  it('merges request, response, and bodies into a normalized record', () => {
    const assembler = createRequestAssembler({ sessionId: 'session-1', tabId: 10, bodyLimit: 1024 });

    assembler.onRequestWillBeSent({
      requestId: 'r1',
      request: {
        url: 'https://example.test/api/orders/search',
        method: 'POST',
        headers: { 'content-type': 'application/json' },
      },
      timestamp: 1,
      type: 'XHR',
    });

    assembler.onRequestBody('r1', '{"status":"pending"}');

    assembler.onResponseReceived({
      requestId: 'r1',
      response: {
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        mimeType: 'application/json',
      },
      timestamp: 2,
    });

    assembler.onResponseBody('r1', '{"items":[{"status":"pending"}]}');

    const record = assembler.onLoadingFinished({ requestId: 'r1', timestamp: 2.42 });

    expect(record.method).toBe('POST');
    expect(record.statusCode).toBe(200);
    expect(record.isJson).toBe(true);
    expect(record.durationMs).toBe(1420);
    expect(record.summaryText).toContain('pending');
  });

  it('marks failed calls as errors', () => {
    const assembler = createRequestAssembler({ sessionId: 'session-1', tabId: 10, bodyLimit: 1024 });

    assembler.onRequestWillBeSent({
      requestId: 'r2',
      request: {
        url: 'https://example.test/api/pricing/recalculate',
        method: 'POST',
        headers: {},
      },
      timestamp: 3,
      type: 'XHR',
    });

    const record = assembler.onLoadingFailed({ requestId: 'r2', timestamp: 4, errorText: 'net::ERR_FAILED' });

    expect(record.hasError).toBe(true);
    expect(record.errorText).toBe('net::ERR_FAILED');
  });
});
