'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { CursorBoxes } from './cursor-boxes';
import { Footer } from './footer';
import { Header } from './header';

/** Public site header/footer; the admin area has its own shell. */
export function SiteChrome({ children }: { children: ReactNode }) {
  const isAdmin = usePathname().startsWith('/admin');
  if (isAdmin) return <>{children}</>;
  return (
    <>
      <CursorBoxes />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-white">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
