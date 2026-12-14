'use client';

import { Check } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Skeleton } from '@/components/ui/misc';
import { Reveal, SectionHeading } from '@/components/ui/reveal';
import { usePackages } from '@/hooks/use-public-data';
import { selectPackage } from '@/lib/package-select';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/utils/format';
import type { PackageType } from '@/types/domain';

const TABS: { id: PackageType; label: string }[] = [
  { id: 'ONE_TIME', label: 'One-time' },
  { id: 'MONTHLY', label: 'Monthly' },
];

export function Pricing() {
  const { data, isLoading, isError, refetch } = usePackages();
  const [tab, setTab] = useState<PackageType>('ONE_TIME');

  const visible = useMemo(() => (data ?? []).filter((p) => p.packageType === tab), [data, tab]);
  const hasMonthly = (data ?? []).some((p) => p.packageType === 'MONTHLY');
  const custom = (data ?? []).filter((p) => p.packageType === 'CUSTOM');

  return (
    <section id="pricing" className="py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Pricing" title="Simple, fixed pricing" description="Pick a package, send your request, and we will confirm the details with you before any payment." />

        <div role="tablist" aria-label="Billing type" className="mx-auto mt-8 flex w-fit rounded-full border bg-card p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn('rounded-full px-5 py-1.5 text-sm font-medium transition-colors', tab === t.id ? 'bg-brand-gradient text-white' : 'text-muted-foreground hover:text-foreground')}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3" aria-live="polite">
          {isLoading && Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-96" />)}
          {isError && (
            <div className="md:col-span-3">
              <Alert tone="error" title="We could not load pricing right now">
                <Button variant="outline" size="sm" className="mt-2" onClick={() => refetch()}>
                  Try again
                </Button>
              </Alert>
            </div>
          )}
          {!isLoading && !isError && visible.length === 0 && (
            <p className="text-center text-muted-foreground md:col-span-3">{tab === 'MONTHLY' && !hasMonthly ? 'Monthly plans are not available right now.' : 'No packages available right now.'}</p>
          )}
          {visible.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.07} className="h-full">
              <div className={cn('relative flex h-full flex-col rounded-2xl border bg-card p-6', p.isRecommended && 'border-violet-500/60 shadow-xl shadow-violet-900/20')}>
                {p.isRecommended && <Badge className="absolute -top-3 left-6 bg-brand-gradient text-white">Recommended</Badge>}
                <h3 className="font-display text-xl font-semibold">{p.name}</h3>
                <p className="mt-1 min-h-10 text-sm text-muted-foreground">{p.description}</p>
                <p className="mt-5 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-semibold">{formatPrice(p.price, p.currency)}</span>
                  <span className="text-sm text-muted-foreground">{p.packageType === 'MONTHLY' ? '/ month' : 'one-time'}</span>
                </p>
                <p className="mt-1 text-sm text-violet-300">
                  {p.numberOfVideos} {p.numberOfVideos === 1 ? 'reel' : 'reels'}
                  {p.packageType === 'MONTHLY' ? ' per month' : ''}
                </p>
                <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-400" aria-hidden /> <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button className="mt-6 w-full" variant={p.isRecommended ? 'default' : 'outline'} onClick={() => selectPackage(p.slug)}>
                  Choose {p.name}
                </Button>
              </div>
            </Reveal>
          ))}
        </div>

        {custom.length > 0 && (
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Need something bigger? {custom.map((c) => (
              <button key={c.slug} onClick={() => selectPackage(c.slug)} className="text-violet-300 underline-offset-4 hover:underline">
                {c.name}
              </button>
            ))}
          </p>
        )}
      </div>
    </section>
  );
}
