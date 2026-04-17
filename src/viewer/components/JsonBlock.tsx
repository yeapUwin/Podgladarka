import { appCopy } from '../../shared/copy';

type JsonBlockProps = {
  title?: string;
  value: unknown;
  emptyMessage?: string;
};

function formatValue(value: unknown) {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return '';
    }

    try {
      return JSON.stringify(JSON.parse(trimmed), null, 2);
    } catch {
      return value;
    }
  }

  if (typeof value === 'object') {
    if (!Array.isArray(value) && Object.keys(value).length === 0) {
      return '';
    }

    return JSON.stringify(value, null, 2);
  }

  return String(value);
}

export function JsonBlock({ title, value, emptyMessage = appCopy.jsonBlock.empty }: JsonBlockProps) {
  const formatted = formatValue(value);
  const isEmpty = !formatted.trim();

  return (
    <section className="json-block-shell">
      {title ? <h4 className="json-block-title">{title}</h4> : null}
      {isEmpty ? (
        <p className="json-block-empty">{emptyMessage}</p>
      ) : (
        <pre className="json-block">
          <code>{formatted}</code>
        </pre>
      )}
    </section>
  );
}
