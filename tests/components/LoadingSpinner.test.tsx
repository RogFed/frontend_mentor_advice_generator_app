import { describe, expect, it } from '@rstest/core';
import { render, screen } from '@testing-library/react';
import LoadingSpinner from '../../src/components/LoadingSpinner/LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders without crash for card variant', () => {
    render(<LoadingSpinner variant="card" />);
    expect(screen.getByRole('status')).toBeTruthy();
  });

  it('renders without crash for button variant', () => {
    render(<LoadingSpinner variant="button" />);
    expect(screen.getByRole('status')).toBeTruthy();
  });

  it('has a visually hidden "Loading…" text for screen readers', () => {
    render(<LoadingSpinner variant="card" />);
    expect(screen.getByText('Loading…')).toBeTruthy();
  });
});
