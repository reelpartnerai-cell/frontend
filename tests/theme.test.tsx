import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { ThemeProvider } from '@/providers/theme-provider';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }));
});

const setup = () => {
  render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
  return userEvent.setup();
};

describe('theme', () => {
  it('switches to dark and persists the choice', async () => {
    const user = setup();
    await user.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('rp-theme')).toBe('dark');
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked();
  });

  it('switches to light and removes the dark class', async () => {
    document.documentElement.classList.add('dark');
    const user = setup();
    await user.click(screen.getByRole('radio', { name: 'Light' }));
    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem('rp-theme')).toBe('light');
  });

  it('system follows the OS preference', async () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} }));
    const user = setup();
    await user.click(screen.getByRole('radio', { name: 'System' }));
    expect(document.documentElement).toHaveClass('dark');
  });
});
