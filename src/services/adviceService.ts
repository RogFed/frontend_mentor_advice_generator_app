import type { AdviceSlip, AdviceSlipApiResponse } from '../types/advice';

const API_URL = 'https://api.adviceslip.com/advice';

const ERRORS = {
  network: 'Could not reach the server. Check your connection and try again.',
  server: 'The advice service returned an error. Please try again.',
  malformed: 'Received an unexpected response. Please try again.',
} as const;

function isValidSlip(slip: unknown): slip is AdviceSlip {
  return (
    typeof slip === 'object' &&
    slip !== null &&
    typeof (slip as AdviceSlip).id === 'number' &&
    Number.isFinite((slip as AdviceSlip).id) &&
    (slip as AdviceSlip).id > 0 &&
    typeof (slip as AdviceSlip).advice === 'string' &&
    (slip as AdviceSlip).advice.trim().length > 0
  );
}

export async function fetchRandomAdvice(): Promise<AdviceSlip> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}?_=${Date.now()}`);
  } catch {
    throw new Error(ERRORS.network);
  }

  if (!response.ok) {
    throw new Error(ERRORS.server);
  }

  let data: AdviceSlipApiResponse;
  try {
    data = (await response.json()) as AdviceSlipApiResponse;
  } catch {
    throw new Error(ERRORS.malformed);
  }

  if (!isValidSlip(data?.slip)) {
    throw new Error(ERRORS.malformed);
  }

  return data.slip;
}
