export function decodeDebuggerBody(body: string, base64Encoded: boolean): string {
  if (!base64Encoded) {
    return body;
  }

  return atob(body);
}

export function truncateBody(text: string, limit: number) {
  return {
    text: text.slice(0, limit),
    truncated: text.length > limit,
  };
}

export function formatResponseBody(text: string, contentType: string) {
  const looksJson = contentType.includes('json');

  if (!looksJson) {
    return { isJson: false, prettyText: text };
  }

  try {
    return {
      isJson: true,
      prettyText: JSON.stringify(JSON.parse(text), null, 2),
    };
  } catch {
    return { isJson: false, prettyText: text };
  }
}
