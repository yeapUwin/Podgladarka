import type { CaptureRecord } from '../shared/capture';

export function buildSummary(
  record: Pick<CaptureRecord, 'method' | 'url' | 'statusCode' | 'hasError' | 'responseBodyText'>,
) {
  const pathname = new URL(record.url).pathname;

  if (record.hasError) {
    return `Żądanie nie powiodło się dla ${record.method} ${pathname}`;
  }

  if (record.responseBodyText.includes('pending')) {
    return `Zwraca oczekujące wyniki dla ${pathname}`;
  }

  return `${record.method} ${pathname} zwróciło ${record.statusCode}`;
}
