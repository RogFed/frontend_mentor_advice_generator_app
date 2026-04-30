import { describe, expect, it } from '@rstest/core';
import { render, screen } from '@testing-library/react';
import ErrorMessage from '../../src/components/ErrorMessage/ErrorMessage';

describe('ErrorMessage', () => {
  it('renders the message text', () => {
    render(<ErrorMessage message="Something went wrong." />);
    expect(screen.getByText('Something went wrong.')).toBeTruthy();
  });

  it('has role="alert"', () => {
    render(<ErrorMessage message="Error occurred." />);
    expect(screen.getByRole('alert')).toBeTruthy();
  });
});
