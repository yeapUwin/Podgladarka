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
    expect(record.summaryText).toContain('oczekujące');
  });

  it('normalizes headers, preserves truncation flags, and prefers response content-type', () => {
    const assembler = createRequestAssembler({ sessionId: 'session-1', tabId: 10, bodyLimit: 8 });

    assembler.onRequestWillBeSent({
      requestId: 'r3',
      request: {
        url: 'https://example.test/api/orders/search',
        method: 'POST',
        headers: { 'X-Request-Id': 'ABC123' },
      },
      timestamp: 5,
      type: 'XHR',
    });

    assembler.onRequestBody('r3', 'request-body-is-too-long');

    assembler.onResponseReceived({
      requestId: 'r3',
      response: {
        status: 200,
        statusText: 'OK',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        mimeType: 'text/plain',
      },
      timestamp: 6,
    });

    assembler.onResponseBody('r3', 'response-body-is-too-long');

    const record = assembler.onLoadingFinished({ requestId: 'r3', timestamp: 6.25 });

    expect(record.requestHeaders['x-request-id']).toBe('ABC123');
    expect(record.responseHeaders['content-type']).toBe('application/json; charset=utf-8');
    expect(record.contentType).toBe('application/json; charset=utf-8');
    expect(record.requestBodyTruncated).toBe(true);
    expect(record.responseBodyTruncated).toBe(true);
  });

  it('ignores late body callbacks after finalization', () => {
    const assembler = createRequestAssembler({ sessionId: 'session-1', tabId: 10, bodyLimit: 1024 });

    assembler.onRequestWillBeSent({
      requestId: 'r4',
      request: {
        url: 'https://example.test/api/orders/search',
        method: 'POST',
        headers: {},
      },
      timestamp: 7,
      type: 'XHR',
    });

    assembler.onLoadingFinished({ requestId: 'r4', timestamp: 7.5 });

    expect(() => assembler.onRequestBody('r4', 'late')).not.toThrow();
    expect(() => assembler.onResponseBody('r4', 'late')).not.toThrow();
  });

  it('rounds duration from raw timestamps independently', () => {
    const assembler = createRequestAssembler({ sessionId: 'session-1', tabId: 10, bodyLimit: 1024 });

    assembler.onRequestWillBeSent({
      requestId: 'r5',
      request: {
        url: 'https://example.test/api/orders/search',
        method: 'POST',
        headers: {},
      },
      timestamp: 1.0004,
      type: 'XHR',
    });

    const record = assembler.onLoadingFinished({ requestId: 'r5', timestamp: 1.0005 });

    expect(record.startedAt).toBe(1000);
    expect(record.endedAt).toBe(1001);
    expect(record.durationMs).toBe(0);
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
