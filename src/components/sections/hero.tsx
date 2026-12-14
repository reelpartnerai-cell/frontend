'use client';

import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, Pause, Play, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

const points = ['No account or sign-up needed', 'Vertical 9:16 reels for every platform', 'Clear, fixed pricing'];

/** Looping hero reel inside a phone frame. Muted + playsInline so it autoplays everywhere; paused when off-screen or reduced-motion. */
function PhoneMockup() {
  const reduce = useReducedMotion(); // only governs the entrance animation; the video has a pause button instead
  const videoRef = useRef<HTMLVideoElement>(null);
  const bgRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [failed, setFailed] = useState(false);
  const userPaused = useRef(false);

  // Browsers only allow autoplay when the *property* muted is true; React sets it late, so force it, then play.
  useEffect(() => {
    const v = videoRef.current;
    const bg = bgRef.current;
    if (!v) return;
    v.muted = true;
    if (bg) bg.muted = true;
    const play = () => {
      if (userPaused.current) return;
      void v.play().catch(() => setPlaying(false));
      void bg?.play().catch(() => undefined);
    };
    const pause = () => {
      v.pause();
      bg?.pause();
    };
    const onTime = () => {
      if (barRef.current && v.duration) barRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      if (bg && Math.abs(bg.currentTime - v.currentTime) > 0.4) bg.currentTime = v.currentTime; // keep the blurred backdrop in sync
    };
    const onError = () => setFailed(true); // unsupported/missing source: show the branded fallback instead of throwing
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('error', onError);
    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);
    v.addEventListener('canplay', play);
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause()), { threshold: 0.2 });
    io.observe(v);
    play();
    return () => {
      io.disconnect();
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('error', onError);
      v.removeEventListener('play', onPlay);
      v.removeEventListener('pause', onPause);
      v.removeEventListener('canplay', play);
    };
  }, []);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      void v.play().catch(() => setFailed(true));
      void bgRef.current?.play().catch(() => undefined);
    } else {
      userPaused.current = true;
      v.pause();
      bgRef.current?.pause();
    }
  };

  return (
    <div className="relative mx-auto w-[260px] sm:w-[300px]">
      {/* ambient glow */}
      <div className="absolute -inset-12 -z-10 rounded-full bg-[radial-gradient(circle,rgb(133_69_255/0.45),rgb(36_85_255/0.2)_45%,transparent_70%)] blur-2xl" aria-hidden />
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24, rotate: 2 }}
        animate={{ opacity: 1, y: 0, rotate: 2 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative aspect-[9/18.5] rounded-[2.8rem] bg-gradient-to-b from-zinc-600 via-zinc-800 to-zinc-700 p-[3px] shadow-[0_40px_80px_-20px_rgb(133_69_255/0.55),0_0_0_1px_rgb(255_255_255/0.08)]"
      >
        {/* side buttons */}
        <span aria-hidden className="absolute top-24 -left-[3px] h-8 w-[3px] rounded-l bg-zinc-600" />
        <span aria-hidden className="absolute top-36 -left-[3px] h-14 w-[3px] rounded-l bg-zinc-600" />
        <span aria-hidden className="absolute top-32 -right-[3px] h-20 w-[3px] rounded-r bg-zinc-600" />

        <div className="relative h-full overflow-hidden rounded-[2.6rem] border-[7px] border-black bg-black">
          {failed && (
            <div className="absolute inset-0 grid place-items-center bg-gradient-to-b from-brand-blue via-brand-violet to-brand-magenta" role="img" aria-label="Reel preview unavailable">
              <Play className="size-12 fill-white text-white/90" aria-hidden />
            </div>
          )}
          {/* blurred copy fills the portrait screen so the whole landscape frame can be shown uncropped */}
          <video ref={bgRef} hidden={failed} className="absolute inset-0 size-full scale-125 object-cover opacity-80 blur-2xl saturate-150" src="/videos/hero-reel.mp4" muted loop playsInline preload="auto" aria-hidden tabIndex={-1} disablePictureInPicture />
          <div className="absolute inset-0 bg-black/25" aria-hidden />
          {/* the actual reel: full frame, centred, never cropped */}
          <div hidden={failed} className="absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden shadow-[0_0_40px_rgb(0_0_0/0.5)]">
            <video
              ref={videoRef}
              className="block aspect-video w-full object-contain"
              src="/videos/hero-reel.mp4"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label="Sample reel playing on a phone"
              disablePictureInPicture
              controlsList="nodownload nofullscreen noremoteplayback"
            />
          </div>
          {/* soft top/bottom shading only on the bars, plus a glass reflection */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.4),transparent_20%,transparent_80%,rgb(0_0_0/0.55))]" aria-hidden />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.1),transparent_30%)]" aria-hidden />

          {/* dynamic island */}
          <div className="absolute top-2.5 left-1/2 h-[22px] w-[74px] -translate-x-1/2 rounded-full bg-black" aria-hidden />

          {/* reel UI */}
          <div className="pointer-events-none absolute inset-x-0 top-11 flex justify-center gap-4 text-[11px] font-medium text-white/70" aria-hidden>
            <span>Following</span>
            <span className="border-b-2 border-white pb-0.5 text-white">For You</span>
          </div>
          <div className="pointer-events-none absolute inset-x-3.5 bottom-6 text-white" aria-hidden>
            <p className="flex items-center gap-1.5 text-xs font-semibold">
              <span className="grid size-6 place-items-center rounded-full bg-brand-gradient text-[9px] font-bold">RP</span>
              @reelpartner.ai
            </p>
            <p className="mt-1.5 text-[11px] leading-snug text-white/90">Your product, turned into a scroll-stopping reel.</p>
          </div>
          <button type="button" hidden={failed} onClick={toggle} aria-label={playing ? 'Pause video' : 'Play video'} className="absolute top-1/2 left-1/2 z-10 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur transition-opacity hover:opacity-100 focus-visible:opacity-100 data-[paused=true]:opacity-100" data-paused={!playing}>
            {playing ? <Pause className="size-6 fill-current" /> : <Play className="ml-0.5 size-6 fill-current" />}
          </button>
          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/25" aria-hidden>
            <div ref={barRef} className="h-full origin-left bg-white transition-transform duration-300 ease-linear" style={{ transform: 'scaleX(0)' }} />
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
          aria-hidden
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
