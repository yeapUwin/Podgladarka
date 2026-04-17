export type SessionState = 'idle' | 'recording' | 'stopped' | 'error';

export type HeaderMap = Record<string, string>;

export interface CaptureRecord {
  id: string;
  sessionId: string;
  tabId: number;
  requestId: string;
  url: string;
  method: string;
  statusCode: number;
  statusText: string;
  resourceType: string;
  startedAt: number;
  endedAt: number;
  durationMs: number;
  requestHeaders: HeaderMap;
  requestBodyText: string;
  requestBodyTruncated: boolean;
  responseHeaders: HeaderMap;
  responseBodyText: string;
  responseBodyTruncated: boolean;
  contentType: string;
  isJson: boolean;
  isBinary: boolean;
  hasError: boolean;
  errorText: string;
  summaryText: string;
}

export interface SessionSnapshot {
  sessionId: string;
  tabId: number | null;
  startedAt: number | null;
  stoppedAt: number | null;
  state: SessionState;
  errorMessage: string;
  requests: CaptureRecord[];
}
