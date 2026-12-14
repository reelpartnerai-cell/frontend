import Link from 'next/link';
import { BRAND } from '@/constants';
import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';

const cols = [
  { title: 'Product', links: [{ href: '/#how-it-works', label: 'How it works' }, { href: '/#portfolio', label: 'Portfolio' }, { href: '/#pricing', label: 'Pricing' }, { href: '/#faq', label: 'FAQ' }] },
  { title: 'Company', links: [{ href: '/about', label: 'About' }, { href: '/contact', label: 'Contact' }] },
  { title: 'Legal', links: [{ href: '/privacy', label: 'Privacy policy' }, { href: '/terms', label: 'Terms of service' }] },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border/60 bg-card/30">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">{BRAND.tagline}</p>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="mb-3 text-sm font-semibold">{c.title}</h2>
            <ul className="space-y-2">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-border/60">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-5">
          <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
