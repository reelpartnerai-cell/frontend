'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { NAV_LINKS } from '@/constants';
import { cn } from '@/lib/utils';
import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 flex justify-center px-3 sm:px-5">
      <div
        className={cn(
          'w-full transition-all duration-300 ease-out',
          scrolled
            ? 'mt-3 max-w-4xl rounded-3xl border border-border/70 bg-background/70 shadow-lg shadow-black/10 backdrop-blur-xl sm:rounded-full'
            : 'mt-0 max-w-6xl rounded-none border border-transparent bg-transparent',
        )}
      >
        <div className={cn('flex items-center justify-between gap-4 transition-all duration-300', scrolled ? 'h-14 px-4 sm:px-5' : 'h-16 px-1 sm:px-3')}>
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle className="hidden lg:inline-flex" />
            <Button asChild className="hidden rounded-full sm:inline-flex" size="sm">
              <Link href="/#start">Get my reel</Link>
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        {open && (
          <nav id="mobile-nav" aria-label="Mobile" className="flex flex-col gap-1 border-t border-border/60 px-3 py-3 md:hidden">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-md px-2 py-2.5 text-sm text-foreground/90 hover:bg-accent">
                {l.label}
              </Link>
            ))}
            <ThemeToggle className="mt-2 w-fit" />
            <Button asChild className="mt-2">
              <Link href="/#start" onClick={() => setOpen(false)}>
                Get my reel
              </Link>
            </Button>
          </nav>
        )}
      </div>
    </header>
  );
}
