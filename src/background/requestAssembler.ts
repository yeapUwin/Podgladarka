import type { CaptureRecord, HeaderMap } from '../shared/capture';
import { formatResponseBody, truncateBody } from '../shared/json';
import { buildSummary } from './summary';

type RequestWillBeSentEvent = {
  requestId: string;
  request: {
    url: string;
    method: string;
    headers: HeaderMap;
  };
  timestamp: number;
  type: string;
};

type ResponseReceivedEvent = {
  requestId: string;
  response: {
    status: number;
    statusText: string;
    headers: HeaderMap;
    mimeType: string;
  };
  timestamp: number;
};

type LoadingFinishedEvent = {
  requestId: string;
  timestamp: number;
};

type LoadingFailedEvent = {
  requestId: string;
  timestamp: number;
  errorText: string;
};

type PendingRecord = {
  requestId: string;
  startedAt: number;
  method: string;
  url: string;
  resourceType: string;
  requestHeaders: HeaderMap;
  requestBodyText: string;
  requestBodyTruncated: boolean;
  responseHeaders: HeaderMap;
  responseBodyText: string;
  responseBodyTruncated: boolean;
  statusCode: number;
  statusText: string;
  contentType: string;
  hasError: boolean;
  errorText: string;
};

type RequestAssemblerConfig = {
  sessionId: string;
  tabId: number;
  bodyLimit: number;
};

export function createRequestAssembler({ sessionId, tabId, bodyLimit }: RequestAssemblerConfig) {
  const pending = new Map<string, PendingRecord>();

  function toMilliseconds(timestamp: number) {
    return Math.round(timestamp * 1000);
  }

  function buildRecord(requestId: string, endTimestamp: number, overrides: Partial<CaptureRecord> = {}): CaptureRecord {
    const request = pending.get(requestId);

    if (!request) {
      throw new Error(`Unknown requestId: ${requestId}`);
    }

    const endedAt = toMilliseconds(endTimestamp);
    const output: CaptureRecord = {
      id: `${sessionId}:${tabId}:${requestId}`,
      sessionId,
      tabId,
      requestId: request.requestId,
      url: request.url,
      method: request.method,
      statusCode: request.statusCode,
      statusText: request.statusText,
      resourceType: request.resourceType,
      startedAt: request.startedAt,
      endedAt,
      durationMs: endedAt - request.startedAt,
      requestHeaders: request.requestHeaders,
      requestBodyText: request.requestBodyText,
      requestBodyTruncated: request.requestBodyTruncated,
      responseHeaders: request.responseHeaders,
      responseBodyText: request.responseBodyText,
      responseBodyTruncated: request.responseBodyTruncated,
      contentType: request.contentType,
      isJson: false,
      isBinary: false,
      hasError: request.hasError,
      errorText: request.errorText,
      summaryText: '',
      ...overrides,
    };

    output.summaryText = buildSummary(output);
    return output;
  }

  return {
    onRequestWillBeSent(event: RequestWillBeSentEvent) {
      pending.set(event.requestId, {
        requestId: event.requestId,
        startedAt: toMilliseconds(event.timestamp),
        method: event.request.method,
        url: event.request.url,
        resourceType: event.type,
        requestHeaders: normalizeHeaders(event.request.headers),
        requestBodyText: '',
        requestBodyTruncated: false,
        responseHeaders: {},
        responseBodyText: '',
        responseBodyTruncated: false,
        statusCode: 0,
        statusText: '',
        contentType: '',
        hasError: false,
        errorText: '',
      });
    },

    onRequestBody(requestId: string, bodyText: string) {
      const request = pending.get(requestId);

      if (!request) {
        throw new Error(`Unknown requestId: ${requestId}`);
      }

      const truncated = truncateBody(bodyText, bodyLimit);
      request.requestBodyText = truncated.text;
      request.requestBodyTruncated = truncated.truncated;
    },

    onResponseReceived(event: ResponseReceivedEvent) {
      const request = pending.get(event.requestId);

      if (!request) {
        throw new Error(`Unknown requestId: ${event.requestId}`);
      }

      request.statusCode = event.response.status;
      request.statusText = event.response.statusText;
      request.responseHeaders = normalizeHeaders(event.response.headers);
      request.contentType = request.responseHeaders['content-type'] || event.response.mimeType || '';
    },

    onResponseBody(requestId: string, bodyText: string) {
      const request = pending.get(requestId);

      if (!request) {
        throw new Error(`Unknown requestId: ${requestId}`);
      }

      const truncated = truncateBody(bodyText, bodyLimit);
      request.responseBodyText = truncated.text;
      request.responseBodyTruncated = truncated.truncated;
    },

    onLoadingFinished(event: LoadingFinishedEvent) {
      const request = pending.get(event.requestId);

      if (!request) {
        throw new Error(`Unknown requestId: ${event.requestId}`);
      }

      const formattedBody = formatResponseBody(request.responseBodyText, request.contentType);
      request.responseBodyText = formattedBody.prettyText;

      const record = buildRecord(event.requestId, event.timestamp, {
        isJson: formattedBody.isJson,
      });

      pending.delete(event.requestId);
      return record;
    },

    onLoadingFailed(event: LoadingFailedEvent) {
      const request = pending.get(event.requestId);

      if (!request) {
        throw new Error(`Unknown requestId: ${event.requestId}`);
      }

      request.hasError = true;
      request.errorText = event.errorText;

      const record = buildRecord(event.requestId, event.timestamp, {
        isJson: false,
        hasError: true,
        errorText: event.errorText,
      });

      pending.delete(event.requestId);
      return record;
    },
  };
}

function normalizeHeaders(headers: HeaderMap): HeaderMap {
  return Object.fromEntries(
    Object.entries(headers).map(([name, value]) => [name.toLowerCase(), String(value)]),
  );
}
