import { describe, expect, it } from 'vitest';
import { createEmptySession, sessionReducer } from '../../../src/background/sessionStore';

describe('session store', () => {
  it('starts a new session for a tab', () => {
    const next = sessionReducer(createEmptySession(), {
      type: 'session/started',
      sessionId: 'session-1',
      tabId: 15,
      startedAt: 100,
    });

    expect(next.state).toBe('recording');
    expect(next.tabId).toBe(15);
  });

  it('adds requests and stops the session', () => {
    const started = sessionReducer(createEmptySession(), {
      type: 'session/started',
      sessionId: 'session-1',
      tabId: 15,
      startedAt: 100,
    });

    const withRequest = sessionReducer(started, {
      type: 'session/request-recorded',
      record: {
        id: '1',
        sessionId: 'session-1',
        tabId: 15,
        requestId: 'r1',
        url: 'https://example.test/api/orders/search',
        method: 'GET',
        statusCode: 200,
        statusText: 'OK',
        resourceType: 'XHR',
        startedAt: 100,
        endedAt: 200,
        durationMs: 100,
        requestHeaders: {},
        requestBodyText: '',
        requestBodyTruncated: false,
        responseHeaders: {},
        responseBodyText: '{}',
        responseBodyTruncated: false,
        contentType: 'application/json',
        isJson: true,
        isBinary: false,
        hasError: false,
        errorText: '',
        summaryText: 'Returns orders',
      },
    });

    const stopped = sessionReducer(withRequest, {
      type: 'session/stopped',
      stoppedAt: 250,
    });

    expect(stopped.requests).toHaveLength(1);
    expect(stopped.state).toBe('stopped');
  });

  it('sorts requests by descending start time', () => {
    const started = sessionReducer(createEmptySession(), {
      type: 'session/started',
      sessionId: 'session-1',
      tabId: 15,
      startedAt: 100,
    });

    const withFirst = sessionReducer(started, {
      type: 'session/request-recorded',
      record: {
        id: '1',
        sessionId: 'session-1',
        tabId: 15,
        requestId: 'r1',
        url: 'https://example.test/api/older',
        method: 'GET',
        statusCode: 200,
        statusText: 'OK',
        resourceType: 'XHR',
        startedAt: 100,
        endedAt: 150,
        durationMs: 50,
        requestHeaders: {},
        requestBodyText: '',
        requestBodyTruncated: false,
        responseHeaders: {},
        responseBodyText: '{}',
        responseBodyTruncated: false,
        contentType: 'application/json',
        isJson: true,
        isBinary: false,
        hasError: false,
        errorText: '',
        summaryText: 'Older request',
      },
    });

    const withSecond = sessionReducer(withFirst, {
      type: 'session/request-recorded',
      record: {
        id: '2',
        sessionId: 'session-1',
        tabId: 15,
        requestId: 'r2',
        url: 'https://example.test/api/newer',
        method: 'GET',
        statusCode: 200,
        statusText: 'OK',
        resourceType: 'XHR',
        startedAt: 200,
        endedAt: 250,
        durationMs: 50,
        requestHeaders: {},
        requestBodyText: '',
        requestBodyTruncated: false,
        responseHeaders: {},
        responseBodyText: '{}',
        responseBodyTruncated: false,
        contentType: 'application/json',
        isJson: true,
        isBinary: false,
        hasError: false,
        errorText: '',
        summaryText: 'Newer request',
      },
    });

    expect(withSecond.requests.map((request) => request.requestId)).toEqual(['r2', 'r1']);
  });

  it('transitions to error and stores the error message', () => {
    const next = sessionReducer(createEmptySession(), {
      type: 'session/error',
      message: 'Debugger detached unexpectedly.',
    });

    expect(next.state).toBe('error');
    expect(next.errorMessage).toBe('Debugger detached unexpectedly.');
  });
});
