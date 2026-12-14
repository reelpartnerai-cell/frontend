'use client';

import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * Phone frame playing a looping muted reel. The whole (landscape) frame is shown uncropped over a blurred copy of itself.
 * Plays only while visible; has a pause button; falls back to a branded screen if the source cannot play.
 */
export function PhoneVideo({ src, handle, caption, className }: { src: string; handle: string; caption: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const bgRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const v = ref.current;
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
      if (bg && Math.abs(bg.currentTime - v.currentTime) > 0.4) bg.currentTime = v.currentTime;
    };
    const onError = () => setFailed(true);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('error', onError);
    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);
    v.addEventListener('canplay', play);
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause()), { threshold: 0.25 });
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
    const v = ref.current;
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
    <div className={cn('relative aspect-[9/18.5] w-full max-w-[280px] rounded-[2.6rem] bg-gradient-to-b from-zinc-600 via-zinc-800 to-zinc-700 p-[3px] shadow-[0_30px_60px_-20px_rgb(133_69_255/0.5),0_0_0_1px_rgb(255_255_255/0.08)]', className)}>
      <span aria-hidden className="absolute top-20 -left-[3px] h-7 w-[3px] rounded-l bg-zinc-600" />
      <span aria-hidden className="absolute top-32 -left-[3px] h-12 w-[3px] rounded-l bg-zinc-600" />
      <span aria-hidden className="absolute top-28 -right-[3px] h-16 w-[3px] rounded-r bg-zinc-600" />
      <div className="group relative h-full overflow-hidden rounded-[2.4rem] border-[6px] border-black bg-black">
        {failed && (
          <div className="absolute inset-0 grid place-items-center bg-gradient-to-b from-brand-blue via-brand-violet to-brand-magenta" role="img" aria-label="Reel preview unavailable">
            <Play className="size-10 fill-white text-white/90" aria-hidden />
          </div>
        )}
        <video ref={bgRef} hidden={failed} className="absolute inset-0 size-full scale-125 object-cover opacity-80 blur-2xl saturate-150" src={src} muted loop playsInline preload="auto" aria-hidden tabIndex={-1} disablePictureInPicture />
        <div className="absolute inset-0 bg-black/25" aria-hidden />
        <div hidden={failed} className="absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden shadow-[0_0_40px_rgb(0_0_0/0.5)]">
          <video ref={ref} className="block aspect-video w-full object-contain" src={src} autoPlay muted loop playsInline preload="auto" aria-label={caption} disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback" />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.4),transparent_20%,transparent_80%,rgb(0_0_0/0.55))]" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.1),transparent_30%)]" aria-hidden />
        <div className="absolute top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rounded-full bg-black" aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 top-10 flex justify-center gap-4 text-[10px] font-medium text-white/70" aria-hidden>
          <span>Following</span>
          <span className="border-b-2 border-white pb-0.5 text-white">For You</span>
        </div>
        <div className="pointer-events-none absolute inset-x-3 bottom-5 text-white" aria-hidden>
          <p className="text-xs font-semibold">@{handle}</p>
          <p className="mt-1 text-[11px] leading-snug text-white/90">{caption}</p>
        </div>
        <button type="button" hidden={failed} onClick={toggle} aria-label={playing ? 'Pause video' : 'Play video'} data-paused={!playing}
          className="absolute top-1/2 left-1/2 z-10 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-[paused=true]:opacity-100">
          {playing ? <Pause className="size-5 fill-current" /> : <Play className="ml-0.5 size-5 fill-current" />}
        </button>
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/25" aria-hidden>
          <div ref={barRef} className="h-full origin-left bg-white transition-transform duration-300 ease-linear" style={{ transform: 'scaleX(0)' }} />
        </div>
      </div>
    </div>
  );
}
