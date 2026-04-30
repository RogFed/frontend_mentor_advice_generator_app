export interface AdviceSlip {
  id: number;
  advice: string;
}

export interface AdviceSlipApiResponse {
  slip: AdviceSlip;
}

export type FetchStatus = 'idle' | 'loading' | 'success' | 'error';

export interface AdviceState {
  status: FetchStatus;
  slip: AdviceSlip | null;
  error: string | null;
}
