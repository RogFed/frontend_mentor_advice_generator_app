import { useCallback, useEffect, useState } from 'react';
import { fetchRandomAdvice } from '../services/adviceService';
import type { AdviceState } from '../types/advice';

const INITIAL_STATE: AdviceState = {
  status: 'idle',
  slip: null,
  error: null,
};

export function useAdvice() {
  const [state, setState] = useState<AdviceState>(INITIAL_STATE);

  const fetchAdvice = useCallback(async () => {
    setState(prev => ({ ...prev, status: 'loading', error: null }));
    try {
      const slip = await fetchRandomAdvice();
      setState({ status: 'success', slip, error: null });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.';
      setState(prev => ({ ...prev, status: 'error', error: message }));
    }
  }, []);

  useEffect(() => {
    fetchAdvice();
  }, [fetchAdvice]);

  return { state, fetchAdvice };
}
