'use client';

import { Play } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Alert, Badge, Skeleton } from '@/components/ui/misc';
import { RemoteImage } from '@/components/ui/remote-image';
import { Reveal, SectionHeading } from '@/components/ui/reveal';
import { usePortfolio } from '@/hooks/use-public-data';
import type { PortfolioItem } from '@/types/domain';

export function Portfolio() {
  const { data, isLoading, isError, refetch } = usePortfolio();
  const [active, setActive] = useState<PortfolioItem | null>(null);
  const items = data?.items ?? [];

  return (
    <section id="portfolio" className="py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Portfolio" title="Reels we have made" description="A selection of our short-form work. Items marked Concept are illustrative samples, not client work." />

        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4" aria-live="polite">
          {isLoading && Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="aspect-[9/16]" />)}
          {items.map((item, i) => (
            <Reveal key={item.slug} delay={i * 0.05}>
              <button
                onClick={() => setActive(item)}
                className="group relative block aspect-[9/16] w-full overflow-hidden rounded-xl border bg-card text-left focus-visible:outline-2"
                aria-label={`Play ${item.title}`}
              >
                <RemoteImage src={item.thumbnailUrl} alt="" fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <span className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-white/90 text-violet-700 opacity-90 transition-transform group-hover:scale-110">
                  <Play className="ml-0.5 size-4 fill-current" aria-hidden />
                </span>
                {item.isConcept && <Badge variant="warning" className="absolute top-3 left-3">Concept</Badge>}
                <div className="absolute inset-x-3 bottom-3">
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-white/70">{item.industry}</p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>

        {isError && (
          <Alert tone="error" title="We could not load the portfolio right now" className="mx-auto mt-8 max-w-lg">
            <Button variant="outline" size="sm" className="mt-2" onClick={() => refetch()}>Try again</Button>
          </Alert>
        )}

        {!isLoading && !isError && items.length === 0 && (
          <div className="mx-auto mt-4 max-w-xl rounded-2xl border border-dashed bg-card/40 p-10 text-center">
            <p className="font-display text-xl font-semibold">Our showcase is being prepared</p>
            <p className="mt-2 text-sm text-muted-foreground">We are curating our first public examples. Tell us your industry and we will share relevant samples.</p>
            <Button asChild className="mt-5" variant="outline">
              <Link href="/contact">Ask for samples</Link>
            </Button>
          </div>
        )}
      </div>

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-sm p-4">
          {active && (
            <>
              <DialogTitle className="pr-8 text-base font-semibold">{active.title}</DialogTitle>
              <DialogDescription className="sr-only">{active.description}</DialogDescription>
              <video key={active.slug} src={active.videoUrl} poster={active.thumbnailUrl} controls autoPlay playsInline preload="metadata" className="mt-3 aspect-[9/16] w-full rounded-lg bg-black object-contain" />
              <p className="mt-3 text-sm text-muted-foreground">{active.description}</p>
              {active.isConcept && <p className="mt-2 text-xs text-amber-300">Concept sample - not produced for a client.</p>}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
