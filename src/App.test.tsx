import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('lists all 28 districts across three regions', async () => {
    window.location.hash = '#/';
    render(<App />);
    const regions = await screen.findAllByRole('heading', { level: 2, name: /Region/ });
    expect(regions).toHaveLength(3);
    const links = screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('#/district/'));
    expect(links).toHaveLength(28);
  });

  it('switches language to Chichewa', async () => {
    window.location.hash = '#/';
    render(<App />);
    await screen.findAllByRole('heading', { level: 2, name: /Region/ });
    await userEvent.click(screen.getByRole('button', { name: /Chichewa/ }));
    expect(await screen.findByRole('heading', { name: 'Chigawo cha Kumpoto' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('ny');
  });

  it('searches stations', async () => {
    window.location.hash = '#/';
    render(<App />);
    await screen.findAllByRole('heading', { level: 2, name: /Region/ });
    await userEvent.type(screen.getByRole('searchbox'), 'Limbe');
    const results = await screen.findByRole('region', { name: 'Search results' });
    expect(within(results).getByText('Limbe Central Station')).toBeInTheDocument();
  });
});
