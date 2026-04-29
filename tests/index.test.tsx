import { expect, rstest, test } from '@rstest/core';
import { render, screen } from '@testing-library/react';
import App from '../src/App';
import * as adviceService from '../src/services/adviceService';

test('renders the main landmark', () => {
  rstest
    .spyOn(adviceService, 'fetchRandomAdvice')
    .mockResolvedValue({ id: 1, advice: 'Hello.' });
  render(<App />);
  expect(screen.getByRole('main')).toBeInTheDocument();
});
