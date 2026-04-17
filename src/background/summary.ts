import type { CaptureRecord } from '../shared/capture';

export function buildSummary(
  record: Pick<CaptureRecord, 'method' | 'url' | 'statusCode' | 'hasError' | 'responseBodyText'>,
) {
  if (record.hasError) {
    return `Request failed for ${record.method} ${new URL(record.url).pathname}`;
  }

  if (record.responseBodyText.includes('pending')) {
    return `Returns pending results for ${new URL(record.url).pathname}`;
  }

  return `${record.method} ${new URL(record.url).pathname} returned ${record.statusCode}`;
}
