import { describe, expect, it } from '@rstest/core';
import { render, screen } from '@testing-library/react';
import AdviceCard from '../../src/components/AdviceCard/AdviceCard';

const slip = { id: 42, advice: 'Testing is good.' };

describe('AdviceCard', () => {
  it('renders the slip number label', () => {
    render(<AdviceCard slip={slip} />);
    expect(screen.getByText(/advice #42/i)).toBeTruthy();
  });

  it('renders the advice text', () => {
    render(<AdviceCard slip={slip} />);
    expect(screen.getByText(/Testing is good/)).toBeTruthy();
  });

  it('has aria-live="polite" on the container', () => {
    const { container } = render(<AdviceCard slip={slip} />);
    expect(container.firstChild).toHaveAttribute('aria-live', 'polite');
  });

  it('has aria-atomic="true" on the container', () => {
    const { container } = render(<AdviceCard slip={slip} />);
    expect(container.firstChild).toHaveAttribute('aria-atomic', 'true');
  });
});
