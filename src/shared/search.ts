import type { CaptureRecord } from './capture';

export function buildSearchText(record: CaptureRecord): string {
  return [
    record.url,
    record.method,
    record.requestBodyText,
    record.responseBodyText,
    record.summaryText,
    Object.values(record.requestHeaders).join(' '),
    Object.values(record.responseHeaders).join(' '),
  ]
    .join(' ')
    .toLowerCase();
}

export function matchesQuery(record: CaptureRecord, query: string): boolean {
  if (!query.trim()) {
    return true;
  }

  return buildSearchText(record).includes(query.trim().toLowerCase());
}

export function isImportantCall(record: CaptureRecord): boolean {
  return record.isJson || record.hasError;
}
