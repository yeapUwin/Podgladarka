import type { CaptureRecord } from './capture';

export type ImportantFilterSettings = {
  json: boolean;
  errors: boolean;
  post: boolean;
  put: boolean;
  patch: boolean;
  delete: boolean;
};

export type ImportantFilterSettingKey = keyof ImportantFilterSettings;

export const DEFAULT_IMPORTANT_FILTER_SETTINGS: ImportantFilterSettings = {
  json: true,
  errors: true,
  post: true,
  put: true,
  patch: true,
  delete: true,
};

const methodSettingMap = {
  POST: 'post',
  PUT: 'put',
  PATCH: 'patch',
  DELETE: 'delete',
} as const satisfies Partial<Record<string, ImportantFilterSettingKey>>;

export function normalizeImportantFilterSettings(
  value: unknown,
): ImportantFilterSettings {
  if (!value || typeof value !== 'object') {
    return DEFAULT_IMPORTANT_FILTER_SETTINGS;
  }

  const candidate = value as Partial<Record<ImportantFilterSettingKey, unknown>>;

  return {
    json: typeof candidate.json === 'boolean' ? candidate.json : DEFAULT_IMPORTANT_FILTER_SETTINGS.json,
    errors: typeof candidate.errors === 'boolean' ? candidate.errors : DEFAULT_IMPORTANT_FILTER_SETTINGS.errors,
    post: typeof candidate.post === 'boolean' ? candidate.post : DEFAULT_IMPORTANT_FILTER_SETTINGS.post,
    put: typeof candidate.put === 'boolean' ? candidate.put : DEFAULT_IMPORTANT_FILTER_SETTINGS.put,
    patch: typeof candidate.patch === 'boolean' ? candidate.patch : DEFAULT_IMPORTANT_FILTER_SETTINGS.patch,
    delete: typeof candidate.delete === 'boolean' ? candidate.delete : DEFAULT_IMPORTANT_FILTER_SETTINGS.delete,
  };
}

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

export function isImportantCall(
  record: CaptureRecord,
  settings: ImportantFilterSettings = DEFAULT_IMPORTANT_FILTER_SETTINGS,
): boolean {
  if (record.isJson && settings.json) {
    return true;
  }

  if (record.hasError && settings.errors) {
    return true;
  }

  const methodKey = methodSettingMap[record.method.toUpperCase() as keyof typeof methodSettingMap];
  return methodKey ? settings[methodKey] : false;
}
