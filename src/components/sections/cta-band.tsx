import { CalendarDays, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { env } from '@/config/env';

export function CtaBand() {
  return (
    <section className="py-12">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-600/25 via-card to-fuchsia-600/20 p-8 text-center sm:p-14">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Not sure where to start?</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">Tell us about your business and we will recommend the right reel and package - no commitment.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/contact">
                <MessageSquare /> Talk to us
              </Link>
            </Button>
            {env.bookingUrl && (
              <Button asChild size="lg" variant="outline">
                <a href={env.bookingUrl} target="_blank" rel="noopener noreferrer">
                  <CalendarDays /> Book a meeting
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
