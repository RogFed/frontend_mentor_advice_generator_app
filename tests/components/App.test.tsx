import { describe, expect, it, rstest } from '@rstest/core';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/App';
import * as adviceService from '../../src/services/adviceService';

const mockSlip = { id: 1, advice: 'Integration test advice.' };
const mockSlip2 = { id: 2, advice: 'Second piece of advice.' };

describe('App — integration', () => {
  it('shows advice after initial auto-fetch succeeds', async () => {
    rstest
      .spyOn(adviceService, 'fetchRandomAdvice')
      .mockResolvedValue(mockSlip);
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Integration test advice/)).toBeTruthy();
    });
    expect(screen.getByText(/advice #1/i)).toBeTruthy();
  });

  it('button click fetches new advice and updates the card', async () => {
    rstest
      .spyOn(adviceService, 'fetchRandomAdvice')
      .mockResolvedValueOnce(mockSlip)
      .mockResolvedValueOnce(mockSlip2);

    render(<App />);
    await waitFor(() => screen.getByText(/Integration test advice/));

    const button = screen.getByRole('button', { name: /get new advice/i });
    await userEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/Second piece of advice/)).toBeTruthy();
    });
  });

  it('button is disabled while fetch is in progress', async () => {
    let resolve: (v: typeof mockSlip) => void = () => {};
    rstest.spyOn(adviceService, 'fetchRandomAdvice').mockReturnValue(
      new Promise(r => {
        resolve = r;
      }),
    );

    render(<App />);
    const button = screen.getByRole('button', { name: /get new advice/i });
    expect(button).toBeDisabled();

    await act(async () => {
      resolve(mockSlip);
    });
    await waitFor(() => expect(button).not.toBeDisabled());
  });

  it('shows initial-load error in card area when first fetch fails', async () => {
    rstest
      .spyOn(adviceService, 'fetchRandomAdvice')
      .mockRejectedValue(
        new Error(
          'Could not reach the server. Check your connection and try again.',
        ),
      );
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeTruthy();
    });
    expect(screen.getByText(/Could not reach the server/)).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /get new advice/i }),
    ).toBeTruthy();
  });

  it('shows refresh error below card while previous advice remains visible', async () => {
    rstest
      .spyOn(adviceService, 'fetchRandomAdvice')
      .mockResolvedValueOnce(mockSlip)
      .mockRejectedValueOnce(
        new Error('The advice service returned an error. Please try again.'),
      );

    render(<App />);
    await waitFor(() => screen.getByText(/Integration test advice/));

    const button = screen.getByRole('button', { name: /get new advice/i });
    await userEvent.click(button);

    await waitFor(() => screen.getByRole('alert'));

    expect(screen.getByText(/Integration test advice/)).toBeTruthy();
    expect(
      screen.getByText(/The advice service returned an error/),
    ).toBeTruthy();
  });

  it('clicking retry after error triggers new fetch and clears error on success', async () => {
    rstest
      .spyOn(adviceService, 'fetchRandomAdvice')
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValueOnce(mockSlip2);

    render(<App />);
    await waitFor(() => screen.getByRole('alert'));

    const button = screen.getByRole('button', { name: /get new advice/i });
    await userEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/Second piece of advice/)).toBeTruthy();
    });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('previous advice remains visible during refresh fetch', async () => {
    let resolve: (v: typeof mockSlip2) => void = () => {};
    rstest
      .spyOn(adviceService, 'fetchRandomAdvice')
      .mockResolvedValueOnce(mockSlip)
      .mockReturnValueOnce(
        new Promise(r => {
          resolve = r;
        }),
      );

    render(<App />);
    await waitFor(() => screen.getByText(/Integration test advice/));

    const button = screen.getByRole('button', { name: /get new advice/i });
    await userEvent.click(button);

    expect(screen.getByText(/Integration test advice/)).toBeTruthy();

    await act(async () => {
      resolve(mockSlip2);
    });
    await waitFor(() => screen.getByText(/Second piece of advice/));
  });
});
