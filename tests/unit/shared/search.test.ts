import { describe, expect, it } from 'vitest';
import type { CaptureRecord } from '../../../src/shared/capture';
import {
  DEFAULT_IMPORTANT_FILTER_SETTINGS,
  buildSearchText,
  isImportantCall,
  matchesQuery,
} from '../../../src/shared/search';

const record: CaptureRecord = {
  id: '1',
  sessionId: 'session-1',
  tabId: 22,
  requestId: 'request-1',
  url: 'https://example.test/api/orders/search',
  method: 'POST',
  statusCode: 200,
  statusText: 'OK',
  resourceType: 'XHR',
  startedAt: 1,
  endedAt: 2,
  durationMs: 1,
  requestHeaders: {},
  requestBodyText: '{"status":"pending"}',
  requestBodyTruncated: false,
  responseHeaders: { 'content-type': 'application/json' },
  responseBodyText: '{"items":[{"status":"pending"}]}',
  responseBodyTruncated: false,
  contentType: 'application/json',
  isJson: true,
  isBinary: false,
  hasError: false,
  errorText: '',
  summaryText: 'Returns pending orders',
};

describe('search helpers', () => {
  it('builds search text across url, body, and summary', () => {
    expect(buildSearchText(record)).toContain('pending');
    expect(buildSearchText(record)).toContain('/api/orders/search');
  });

  it('matches free-text search queries', () => {
    expect(matchesQuery(record, 'pending')).toBe(true);
    expect(matchesQuery(record, 'customer-404')).toBe(false);
    expect(matchesQuery(record, '   ')).toBe(true);
  });

  it('marks JSON, errors, and mutating methods as important by default', () => {
    expect(isImportantCall(record)).toBe(true);
    expect(isImportantCall({ ...record, isJson: false, hasError: true })).toBe(true);
    expect(isImportantCall({ ...record, isJson: false, method: 'PATCH', hasError: false })).toBe(true);
    expect(isImportantCall({ ...record, isJson: false, method: 'DELETE', hasError: false })).toBe(true);
    expect(isImportantCall({ ...record, isJson: false, method: 'GET', hasError: false })).toBe(false);
  });

  it('respects custom important filter settings', () => {
    const patchRecord = { ...record, isJson: false, method: 'PATCH', hasError: false };

    expect(
      isImportantCall(patchRecord, {
        ...DEFAULT_IMPORTANT_FILTER_SETTINGS,
        patch: false,
      }),
    ).toBe(false);

    expect(
      isImportantCall(
        { ...record, isJson: false, method: 'GET', hasError: true },
        {
          ...DEFAULT_IMPORTANT_FILTER_SETTINGS,
          errors: false,
        },
      ),
    ).toBe(false);
  });
});
