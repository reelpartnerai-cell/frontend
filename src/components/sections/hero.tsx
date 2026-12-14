'use client';

import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, Play, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const points = ['No account or sign-up needed', 'Vertical 9:16 reels for every platform', 'Clear, fixed pricing'];

function PhoneMockup() {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto w-[260px] sm:w-[290px]" aria-hidden>
      <div className="absolute -inset-10 -z-10 rounded-full bg-violet-600/25 blur-3xl" />
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24, rotate: 2 }}
        animate={{ opacity: 1, y: 0, rotate: 2 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative aspect-[9/18.5] rounded-[2.4rem] border-4 border-zinc-800 bg-zinc-950 p-2 shadow-2xl shadow-violet-900/40"
      >
        <div className="relative h-full overflow-hidden rounded-[1.9rem] bg-gradient-to-b from-violet-700 via-fuchsia-700 to-indigo-900">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_45%)]" />
          <div className="absolute top-3 left-1/2 h-1.5 w-16 -translate-x-1/2 rounded-full bg-black/40" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="grid size-16 place-items-center rounded-full bg-white/90 text-violet-700 shadow-lg">
              <Play className="ml-1 size-7 fill-current" />
            </div>
          </div>
          <div className="absolute inset-x-4 bottom-5 space-y-2">
            <div className="h-2 w-3/4 rounded-full bg-white/80" />
            <div className="h-2 w-1/2 rounded-full bg-white/50" />
            <div className="mt-3 h-1 w-full rounded-full bg-white/25">
              <div className="h-1 w-1/3 rounded-full bg-white" />
            </div>
          </div>
        </div>
      </motion.div>
      {[
        { t: 'Hook in 3 seconds', c: '-left-14 top-16', r: '-4deg', d: '0s' },
        { t: 'Auto captions', c: '-right-12 top-1/2', r: '3deg', d: '1.2s' },
        { t: 'Clear call to action', c: '-left-10 bottom-20', r: '-2deg', d: '2.4s' },
      ].map((chip) => (
        <div
          key={chip.t}
          style={{ '--r': chip.r, animationDelay: chip.d } as React.CSSProperties}
          className={`animate-float absolute ${chip.c} hidden rounded-full border border-border bg-card/90 px-3 py-1.5 text-xs font-medium shadow-lg backdrop-blur sm:block`}
        >
          {chip.t}
        </div>
      ))}
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 lg:pb-28">
      <div className="container-page grid items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1.5 text-xs font-medium text-violet-200">
            <Sparkles className="size-3.5" aria-hidden /> Your AI Video Marketing Partner
          </p>
          <h1 className="font-display text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">
            Turn your business into <span className="text-gradient">scroll-stopping reels</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground text-pretty">
            Share a reel you love, your website, or a few lines about what you do. We produce on-brand short-form videos for Instagram, TikTok, YouTube Shorts and Facebook - ready to post.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/#start">
                Get my reel <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/#pricing">See pricing</Link>
            </Button>
          </div>
          <ul className="mt-8 space-y-2.5 text-sm text-muted-foreground">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-2.5">
                <CheckCircle2 className="size-4 text-emerald-500" aria-hidden /> {p}
              </li>
            ))}
          </ul>
        </div>
        <PhoneMockup />
      </div>
    </section>
  );
}
