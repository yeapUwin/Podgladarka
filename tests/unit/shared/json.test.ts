import { describe, expect, it } from 'vitest';
import { decodeDebuggerBody, formatResponseBody, truncateBody } from '../../../src/shared/json';

describe('json helpers', () => {
  it('formats JSON responses', () => {
    const formatted = formatResponseBody('{"status":"pending"}', 'application/json');

    expect(formatted.isJson).toBe(true);
    expect(formatted.prettyText).toContain('"status": "pending"');
  });

  it('decodes base64 payloads returned by the debugger', () => {
    const decoded = decodeDebuggerBody('eyJvayI6dHJ1ZX0=', true);

    expect(decoded).toBe('{"ok":true}');
  });

  it('decodes UTF-8 base64 payloads returned by the debugger', () => {
    const decoded = decodeDebuggerBody('xbzDs8WCxIc=', true);

    expect(decoded).toBe('żółć');
  });

  it('formats JSON responses with mixed-case content types', () => {
    const formatted = formatResponseBody('{"status":"pending"}', 'Application/JSON');

    expect(formatted.isJson).toBe(true);
    expect(formatted.prettyText).toContain('"status": "pending"');
  });

  it('passes through invalid JSON bodies', () => {
    const formatted = formatResponseBody('not-json', 'application/json');

    expect(formatted.isJson).toBe(false);
    expect(formatted.prettyText).toBe('not-json');
  });

  it('truncates oversized payloads', () => {
    const truncated = truncateBody('abcdef', 4);

    expect(truncated.text).toBe('abcd');
    expect(truncated.truncated).toBe(true);
  });
});
