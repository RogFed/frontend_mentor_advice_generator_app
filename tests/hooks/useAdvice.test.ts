import { describe, expect, it, rstest } from '@rstest/core';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useAdvice } from '../../src/hooks/useAdvice';
import * as adviceService from '../../src/services/adviceService';

const mockSlip = { id: 7, advice: 'Hook test advice.' };

describe('useAdvice', () => {
  it('auto-fetches on mount and transitions to success', async () => {
    rstest
      .spyOn(adviceService, 'fetchRandomAdvice')
      .mockResolvedValue(mockSlip);
    const { result } = renderHook(() => useAdvice());

    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });

    expect(result.current.state.slip).toEqual(mockSlip);
    expect(result.current.state.error).toBeNull();
  });

  it('sets status to loading before the service resolves', async () => {
    let resolve: (v: typeof mockSlip) => void = () => { };
    rstest.spyOn(adviceService, 'fetchRandomAdvice').mockReturnValue(
      new Promise(r => {
        resolve = r;
      }),
    );

    const { result } = renderHook(() => useAdvice());
    expect(result.current.state.status).toBe('loading');

    await act(async () => {
      resolve(mockSlip);
    });

    expect(result.current.state.status).toBe('success');
  });

  it('transitions to error with message when service rejects', async () => {
    rstest
      .spyOn(adviceService, 'fetchRandomAdvice')
      .mockRejectedValue(
        new Error(
          'Could not reach the server. Check your connection and try again.',
        ),
      );
    const { result } = renderHook(() => useAdvice());

    await waitFor(() => {
      expect(result.current.state.status).toBe('error');
    });

    expect(result.current.state.error).toMatch('Could not reach the server');
    expect(result.current.state.slip).toBeNull();
  });

  it('preserves slip in state when a refresh fetch fails', async () => {
    rstest
      .spyOn(adviceService, 'fetchRandomAdvice')
      .mockResolvedValueOnce(mockSlip)
      .mockRejectedValueOnce(
        new Error('The advice service returned an error. Please try again.'),
      );

    const { result } = renderHook(() => useAdvice());

    await waitFor(() => expect(result.current.state.status).toBe('success'));

    await act(async () => {
      await result.current.fetchAdvice();
    });

    expect(result.current.state.status).toBe('error');
    expect(result.current.state.slip).toEqual(mockSlip);
  });

  it('clears error at the start of a new fetch', async () => {
    rstest
      .spyOn(adviceService, 'fetchRandomAdvice')
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValueOnce(mockSlip);

    const { result } = renderHook(() => useAdvice());
    await waitFor(() => expect(result.current.state.status).toBe('error'));

    await act(async () => {
      await result.current.fetchAdvice();
    });

    expect(result.current.state.error).toBeNull();
    expect(result.current.state.slip).toEqual(mockSlip);
  });
});
