import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';

const districtLinks = () =>
  within(screen.getByRole('tabpanel'))
    .getAllByRole('link')
    .filter((a) => a.getAttribute('href')?.startsWith('#/district/'));

async function renderHome() {
  render(<App />);
  return screen.findAllByRole('tab');
}

describe('App', () => {
  beforeEach(() => {
    window.location.hash = '#/';
  });

  it('shows one region at a time and covers all 28 districts across the three tabs', async () => {
    const tabs = await renderHome();
    expect(tabs).toHaveLength(3);
    let total = 0;
    for (const tab of tabs) {
      await userEvent.click(tab);
      expect(tab).toHaveAttribute('aria-selected', 'true');
      total += districtLinks().length;
    }
    expect(total).toBe(28);
  });

  it('filters to districts that have fuel', async () => {
    await renderHome();
    await userEvent.click(screen.getByRole('tab', { name: /Southern/ }));
    const before = districtLinks().length;
    await userEvent.click(screen.getByRole('checkbox', { name: /Only districts with fuel/ }));
    const after = districtLinks();
    expect(after.length).toBeLessThan(before);
    expect(after.length).toBeGreaterThan(0);
  });

  it('opens a region from a link', async () => {
    window.location.hash = '#/?region=northern';
    await renderHome();
    expect(screen.getByRole('tab', { name: /Northern/ })).toHaveAttribute('aria-selected', 'true');
    expect(districtLinks().map((a) => a.textContent)).toEqual(
      expect.arrayContaining([expect.stringContaining('Karonga')]),
    );
  });

  it('explains the colours and has a footer', async () => {
    await renderHome();
    expect(screen.getByRole('heading', { name: 'What the colours mean' })).toBeInTheDocument();
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByText(/reported by station staff/)).toBeInTheDocument();
  });

  it('switches language to Chichewa', async () => {
    await renderHome();
    await userEvent.click(screen.getAllByRole('button', { name: /Chichewa/ })[0]!);
    expect(await screen.findByRole('tab', { name: /Chigawo cha Kumpoto/ })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('ny');
  });

  it('searches stations', async () => {
    await renderHome();
    await userEvent.type(screen.getByRole('searchbox'), 'Limbe');
    const results = await screen.findByRole('region', { name: 'Search results' });
    expect(within(results).getByText('Limbe Central Station')).toBeInTheDocument();
  });
});
