import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FuelBadge } from './FuelBadge';

describe('FuelBadge', () => {
  it('shows green state with an accessible label', () => {
    const { container } = render(<FuelBadge fuel="diesel" available />);
    expect(screen.getByText('Diesel')).toBeInTheDocument();
    expect(screen.getByText(/has fuel/)).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('fuel-badge--yes');
  });

  it('shows red state', () => {
    const { container } = render(<FuelBadge fuel="paraffin" available={false} />);
    expect(screen.getByText(/no fuel/)).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('fuel-badge--no');
  });
});
