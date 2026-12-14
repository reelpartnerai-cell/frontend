import { Bookmark, Captions, Clapperboard, Heart, MessageCircle, Mic2, Music2, Radar, Send, Share2, Sparkles, Target, Users } from 'lucide-react';
import { Reveal, SectionHeading } from '@/components/ui/reveal';
import { cn } from '@/lib/utils';

/* ---------- Industry marquee ---------- */
const industries = ['Barbershops', 'Dental clinics', 'Bakeries', 'Fitness studios', 'Real estate', 'Cafes', 'Salons', 'Online stores', 'Restaurants', 'Clothing brands', 'Car detailing', 'Coaches'];

export function IndustryMarquee() {
  const row = (rev?: boolean) => (
    <div className={cn('flex shrink-0 items-center gap-3 pr-3', rev ? 'animate-marquee-rev' : 'animate-marquee')} aria-hidden={rev || undefined}>
      {[...industries, ...industries].map((n, i) => (
        <span key={`${n}-${i}`} className="rounded-full border bg-card/60 px-4 py-2 text-sm whitespace-nowrap text-muted-foreground backdrop-blur">
          {n}
        </span>
      ))}
    </div>
  );
  return (
    <section aria-label="Industries we make reels for" className="py-10">
      <p className="mb-5 text-center text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">Made for local businesses and online brands</p>
      <div className="marquee-mask space-y-3 overflow-hidden">
        <div className="flex w-max">{row()}{row()}</div>
        <div className="flex w-max">{row(true)}{row(true)}</div>
      </div>
    </section>
  );
}

/* ---------- 3 steps with a sample brief ---------- */
export function SimpleSteps() {
  return (
    <section id="how-it-works" className="py-20">
      <div className="container-page">
        <SectionHeading eyebrow="No prompting" title="You share it. We script it. You post it." description="Skip the blank page. Tell us about your business and we do the creative thinking." />
        <ol className="mt-12 grid gap-5 lg:grid-cols-3">
          {[
            { n: '01', t: 'You share', b: 'A website link, a reel you like, or a few lines about your product. That is all we need to start.' },
            { n: '02', t: 'We write', b: 'We research your audience and draft a shot-by-shot brief with hook, script, captions and call to action.' },
            { n: '03', t: 'You post', b: 'Receive a finished 9:16 reel ready for Instagram, TikTok, YouTube Shorts and Facebook.' },
          ].map((s, i) => (
            <Reveal key={s.n} delay={i * 0.08}>
              <li className="h-full rounded-2xl border bg-card/60 p-6 backdrop-blur">
                <span className="font-mono text-sm text-primary">{s.n}</span>
                <h3 className="mt-2 text-xl">{s.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.b}</p>
              </li>
            </Reveal>
          ))}
        </ol>

        <Reveal className="mx-auto mt-8 max-w-3xl">
          <figure className="overflow-hidden rounded-2xl border bg-card/80 shadow-xl backdrop-blur">
            <figcaption className="flex items-center justify-between border-b px-5 py-3 text-xs text-muted-foreground">
              <span className="font-mono">brief.sample</span>
              <span>Illustration · written for you</span>
            </figcaption>
            <div className="space-y-3 p-5 font-mono text-[13px] leading-relaxed">
              {[
                ['0:00-0:03', 'HOOK', 'Close-up of the product. Text: "Nobody told you this about haircuts."'],
                ['0:03-0:12', 'PROOF', 'Quick cuts of the service, upbeat music, captions on.'],
                ['0:12-0:20', 'OFFER', 'Owner to camera: first visit gets 20% off.'],
                ['0:20-0:25', 'CTA', 'End card with logo, address and "Book now".'],
              ].map(([t, k, v]) => (
                <p key={t} className="grid gap-x-3 sm:grid-cols-[6.5rem_4.5rem_1fr]">
                  <span className="text-muted-foreground">{t}</span>
                  <span className="font-semibold text-brand-cyan-dark">{k}</span>
                  <span>{v}</span>
                </p>
              ))}
              <p className="border-t pt-3 text-xs text-muted-foreground">Format 9:16 · 25 seconds · captions and music included</p>
            </div>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Research ---------- */
export function Research() {
  const items = [
    { icon: Target, t: 'Your product', b: 'What you sell and why people buy it.' },
    { icon: Radar, t: 'Your industry', b: 'The formats and hooks that fit your niche.' },
    { icon: Users, t: 'Your buyers', b: 'Who they are and what makes them stop scrolling.' },
    { icon: Sparkles, t: 'What is working now', b: 'Current short-form trends worth borrowing.' },
  ];
  return (
    <section className="py-20">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading align="left" eyebrow="Research first" title="We study your market before we write a word" description="Every reel starts with research, so it speaks to your customers and not to everyone." />
          <ol className="mt-8 grid gap-4 sm:grid-cols-2">
            {items.map((it, i) => (
              <Reveal key={it.t} delay={i * 0.06}>
                <li className="rounded-xl border bg-card/60 p-4 backdrop-blur">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs text-primary">0{i + 1}</span>
                    <it.icon className="size-4 text-violet-300" aria-hidden />
                  </div>
                  <h3 className="mt-2 text-base">{it.t}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{it.b}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
        <Reveal>
          <div className="rounded-2xl border bg-card/80 p-5 shadow-xl backdrop-blur" aria-label="Illustration of a research summary">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-mono">research.summary</span>
              <span>Illustration</span>
            </div>
            <p className="mt-4 text-sm font-semibold">Neighbourhood barbershop</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {[['Audience', 'Men 18-40, local'], ['Best format', 'Before / after'], ['Hook style', 'Bold claim + text'], ['Length', '20-30 seconds']].map(([k, v]) => (
                <div key={k} className="rounded-lg border bg-background/60 p-3">
                  <p className="text-[11px] tracking-wide text-muted-foreground uppercase">{k}</p>
                  <p className="mt-1 text-sm font-medium">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Example phone cards ---------- */
const examples = [
  { name: 'Fade & Blade', tag: 'Before / after', g: 'from-brand-blue via-brand-violet to-brand-magenta' },
  { name: 'Bright Smile Dental', tag: 'Myth buster', g: 'from-brand-cyan via-brand-blue to-brand-violet' },
  { name: 'Morning Crumb', tag: 'Behind the scenes', g: 'from-brand-violet via-brand-purple to-brand-magenta' },
  { name: 'Iron Yard Gym', tag: 'Transformation', g: 'from-brand-blue via-brand-purple to-brand-cyan' },
];

export function Examples() {
  return (
    <section className="py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Built for the feed" title="Made to look at home in the For You page" description="Formats chosen for how people actually watch. Illustrative examples." />
        <ul className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4">
          {examples.map((e, i) => (
            <Reveal key={e.name} delay={i * 0.07}>
              <li>
                <div className="relative mx-auto aspect-[9/16] w-full max-w-[220px] overflow-hidden rounded-3xl border-4 border-zinc-800 bg-zinc-950 shadow-xl" aria-hidden>
                  <div className={cn('absolute inset-0 bg-gradient-to-b opacity-90', e.g)} />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_50%)]" />
                  <p className="absolute top-3 left-0 right-0 text-center text-[10px] font-medium text-white/80">Following &nbsp;|&nbsp; <b className="text-white">For You</b></p>
                  <div className="absolute right-2 bottom-16 flex flex-col items-center gap-3 text-white/90">
                    <Heart className="size-4" /><MessageCircle className="size-4" /><Bookmark className="size-4" /><Share2 className="size-4" />
                  </div>
                  <div className="absolute inset-x-3 bottom-3 text-white">
                    <p className="text-xs font-semibold">@{e.name.toLowerCase().replace(/[^a-z]+/g, '')}</p>
                    <p className="mt-0.5 text-[10px] text-white/80">Fresh reel for this week #{e.tag.split(' ')[0].toLowerCase()}</p>
                  </div>
                </div>
                <p className="mt-3 text-center text-sm font-medium">{e.name}</p>
                <p className="text-center text-xs text-muted-foreground">{e.tag}</p>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Production timeline ---------- */
const tracks: { icon: typeof Clapperboard; label: string; start: number; len: number; color: string }[] = [
  { icon: Clapperboard, label: 'Hook', start: 0, len: 12, color: 'bg-brand-cyan' },
  { icon: Clapperboard, label: 'Presenter', start: 12, len: 38, color: 'bg-brand-blue' },
  { icon: Clapperboard, label: 'B-roll', start: 30, len: 40, color: 'bg-brand-violet' },
  { icon: Clapperboard, label: 'Product', start: 55, len: 25, color: 'bg-brand-purple' },
  { icon: Clapperboard, label: 'End card', start: 82, len: 18, color: 'bg-brand-magenta' },
  { icon: Mic2, label: 'Voice', start: 5, len: 80, color: 'bg-brand-blue/70' },
  { icon: Music2, label: 'Music', start: 0, len: 100, color: 'bg-brand-violet/70' },
  { icon: Captions, label: 'Captions', start: 3, len: 94, color: 'bg-brand-cyan/70' },
];

export function Timeline() {
  return (
    <section className="py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Production" title="Every layer, handled for you" description="Visuals, voice, music and captions assembled into one polished reel. Illustration of a 30-second edit." />
        <Reveal className="mx-auto mt-12 max-w-4xl">
          <div className="rounded-2xl border bg-card/80 p-5 shadow-xl backdrop-blur" role="img" aria-label="Illustration of a reel timeline with hook, presenter, b-roll, product, end card, voice, music and caption tracks">
            <div className="mb-3 flex justify-between pl-24 text-[11px] text-muted-foreground"><span>0s</span><span>10s</span><span>20s</span><span>30s</span></div>
            <div className="space-y-2">
              {tracks.map((t) => (
                <div key={t.label} className="flex items-center gap-3">
                  <span className="flex w-21 shrink-0 items-center gap-1.5 text-xs text-muted-foreground"><t.icon className="size-3.5" aria-hidden />{t.label}</span>
                  <div className="relative h-6 flex-1 rounded-md bg-muted">
                    <div className={cn('absolute inset-y-0 rounded-md', t.color)} style={{ left: `${t.start}%`, width: `${t.len}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Feature cards ---------- */
export function Features() {
  const f = [
    { icon: Target, t: 'Tuned for engagement', b: 'Strong hooks, tight pacing and clear calls to action, built around how short-form video performs.' },
    { icon: Send, t: 'Personal to your product', b: 'Your brand, offers and tone, not a generic template with your logo dropped in.' },
    { icon: Sparkles, t: 'Fluent in your industry', b: 'We speak your customers’ language, from local services to online stores.' },
  ];
  return (
    <section className="py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Why it works" title="Organic by design. Specific to you." />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {f.map((x, i) => (
            <Reveal key={x.t} delay={i * 0.08}>
              <div className="h-full rounded-2xl border bg-card/60 p-6 backdrop-blur transition-colors hover:border-primary/50">
                <div className="mb-4 grid size-11 place-items-center rounded-xl bg-primary/15 text-primary"><x.icon className="size-5" aria-hidden /></div>
                <h3 className="text-lg">{x.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{x.b}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
