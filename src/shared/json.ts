export function decodeDebuggerBody(body: string, base64Encoded: boolean): string {
  if (!base64Encoded) {
    return body;
  }

  const binary = atob(body);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));

  return new TextDecoder().decode(bytes);
}

export function truncateBody(text: string, limit: number) {
  return {
    text: text.slice(0, limit),
    truncated: text.length > limit,
  };
}

export function formatResponseBody(text: string, contentType: string) {
  const looksJson = contentType.toLowerCase().includes('json');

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
