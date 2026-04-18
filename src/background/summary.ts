import type { CaptureRecord } from '../shared/capture';

export function buildSummary(
  record: Pick<CaptureRecord, 'method' | 'url' | 'statusCode' | 'hasError' | 'responseBodyText'>,
) {
  if (record.hasError) {
    return `Żądanie ${record.method} zakończyło się błędem`;
  }

  if (record.responseBodyText.includes('pending')) {
    return 'Zwraca oczekujące wyniki';
  }

  return `${record.method} zwróciło ${record.statusCode}`;
}
