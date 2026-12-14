'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { cn } from '@/lib/utils';
import { useTheme, type Theme } from '@/providers/theme-provider';

const options: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

const noop = () => () => {};
/** True only after hydration, so the selected state never mismatches server HTML. */
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  return (
    <div role="radiogroup" aria-label="Colour theme" className={cn('inline-flex rounded-full border bg-card/60 p-0.5 backdrop-blur', className)}>
      {options.map((o) => {
        const active = mounted && theme === o.value;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={active} aria-label={o.label} title={o.label} onClick={() => setTheme(o.value)}
            className={cn('grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground', active && 'bg-primary text-white hover:text-white')}>
            <o.icon className="size-4" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
