import { describe, expect, it, rstest } from '@rstest/core';
import { fetchRandomAdvice } from '../../src/services/adviceService';

const mockSlip = { id: 42, advice: 'Test advice.' };

function makeResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('fetchRandomAdvice', () => {
  it('resolves with a valid AdviceSlip on success', async () => {
    rstest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(makeResponse({ slip: mockSlip }));
    const result = await fetchRandomAdvice();
    expect(result).toEqual(mockSlip);
  });

  it('appends a cache-busting ?_= query param to the URL', async () => {
    const fetchSpy = rstest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(makeResponse({ slip: mockSlip }));
    await fetchRandomAdvice();
    const calledUrl = fetchSpy.mock.calls[0][0] as string;
    expect(calledUrl).toMatch(/\?_=\d+/);
  });

  it('throws a network-error message when fetch rejects', async () => {
    rstest
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new Error('Network error'));
    await expect(fetchRandomAdvice()).rejects.toThrow(
      'Could not reach the server',
    );
  });

  it('throws a server-error message on a non-OK HTTP response', async () => {
    rstest.spyOn(globalThis, 'fetch').mockResolvedValue(makeResponse('', 500));
    await expect(fetchRandomAdvice()).rejects.toThrow(
      'The advice service returned an error',
    );
  });

  it('throws a malformed-response message when slip field is missing', async () => {
    rstest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(makeResponse({ wrong: 'shape' }));
    await expect(fetchRandomAdvice()).rejects.toThrow(
      'Received an unexpected response',
    );
  });

  it('throws a malformed-response message when advice is empty string', async () => {
    rstest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(makeResponse({ slip: { id: 1, advice: '   ' } }));
    await expect(fetchRandomAdvice()).rejects.toThrow(
      'Received an unexpected response',
    );
  });
});
