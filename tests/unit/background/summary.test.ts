import { describe, expect, it } from 'vitest';
import { buildSummary } from '../../../src/background/summary';

describe('buildSummary', () => {
  it('keeps generic summaries compact for long technical endpoints', () => {
    expect(
      buildSummary({
        method: 'GET',
        url: 'https://example.test/bell-widget/cb9ddbc4b9061f09b4d88955505b89be',
        statusCode: 200,
        hasError: false,
        responseBodyText: '',
      }),
    ).toBe('GET zwróciło 200');
  });
});
