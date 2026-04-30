import { describe, expect, it, rstest } from '@rstest/core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdviceButton from '../../src/components/AdviceButton/AdviceButton';

describe('AdviceButton', () => {
  it('renders the button', () => {
    render(<AdviceButton onClick={() => { }} isLoading={false} />);
    expect(screen.getByRole('button')).toBeTruthy();
  });

  it('has correct aria-label', () => {
    render(<AdviceButton onClick={() => { }} isLoading={false} />);
    expect(screen.getByRole('button')).toHaveAttribute(
      'aria-label',
      'Get new advice',
    );
  });

  it('is disabled when isLoading is true', () => {
    render(<AdviceButton onClick={() => { }} isLoading={true} />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('is enabled when isLoading is false', () => {
    render(<AdviceButton onClick={() => { }} isLoading={false} />);
    expect(screen.getByRole('button')).not.toBeDisabled();
  });

  it('calls onClick when clicked', async () => {
    const onClick = rstest.fn();
    render(<AdviceButton onClick={onClick} isLoading={false} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('icon img has aria-hidden="true"', () => {
    render(<AdviceButton onClick={() => { }} isLoading={false} />);
    const img = screen.getByRole('button').querySelector('img');
    expect(img).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows loading spinner when isLoading is true', () => {
    render(<AdviceButton onClick={() => { }} isLoading={true} />);
    expect(screen.getByRole('status')).toBeTruthy();
  });

  it('does not show loading spinner when isLoading is false', () => {
    render(<AdviceButton onClick={() => { }} isLoading={false} />);
    expect(screen.queryByRole('status')).toBeNull();
  });
});
