import type { Metadata, Viewport } from 'next';
import { Inter, Sora } from 'next/font/google';
import type { ReactNode } from 'react';
import { Analytics } from '@/components/layout/analytics';
import { SiteChrome } from '@/components/layout/site-chrome';
import { env } from '@/config/env';
import { BRAND } from '@/constants';
import { THEME_SCRIPT, ThemeProvider } from '@/providers/theme-provider';
import { QueryProvider } from '@/providers/query-provider';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const display = Sora({ subsets: ['latin'], variable: '--font-sora', weight: ['600', '700', '800'], display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(env.appUrl),
  title: { default: `${BRAND.name} - ${BRAND.tagline.replace(/\.$/, '')}`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
  applicationName: BRAND.name,
  openGraph: { type: 'website', siteName: BRAND.name, title: `${BRAND.name} - ${BRAND.tagline.replace(/\.$/, '')}`, description: BRAND.description },
  twitter: { card: 'summary_large_image', title: BRAND.name, description: BRAND.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#060322' }, { media: '(prefers-color-scheme: light)', color: '#f7f6ff' }], colorScheme: 'dark light' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider>
        <QueryProvider>
          <SiteChrome>{children}</SiteChrome>
        </QueryProvider>
        <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
