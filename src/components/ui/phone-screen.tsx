import type { LucideIcon } from 'lucide-react';
import { BatteryFull, Signal, Wifi } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Phone frame with a static, branded "For You" screen. No video: a gradient, an icon, the steps of the reel,
 * and the feed chrome (status bar, tabs, handle, caption, home indicator). Nothing here is a real metric.
 */
export function PhoneScreen({
  icon: Icon,
  handle,
  caption,
  tone,
  steps,
  className,
}: {
  icon: LucideIcon;
  handle: string;
  caption: string;
  /** Tailwind gradient classes for the screen background. */
  tone: string;
  /** The beats of the reel, shown as numbered chips. */
  steps: string[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative aspect-[9/19] w-full max-w-[17.5rem] rounded-[2.9rem] bg-gradient-to-b from-zinc-500 via-zinc-800 to-zinc-600 p-[3px] shadow-[0_40px_80px_-24px_rgb(133_69_255/0.55),0_0_0_1px_rgb(255_255_255/0.1)]',
        className,
      )}
    >
      {/* side buttons */}
      <span aria-hidden className="absolute top-24 -left-[3px] h-7 w-[3px] rounded-l bg-zinc-500" />
      <span aria-hidden className="absolute top-36 -left-[3px] h-12 w-[3px] rounded-l bg-zinc-500" />
      <span aria-hidden className="absolute top-52 -left-[3px] h-12 w-[3px] rounded-l bg-zinc-500" />
      <span aria-hidden className="absolute top-40 -right-[3px] h-20 w-[3px] rounded-r bg-zinc-500" />

      <div className={cn('relative h-full overflow-hidden rounded-[2.75rem] border-[5px] border-black bg-gradient-to-b', tone)}>
        {/* soft light blobs */}
        <div aria-hidden className="absolute -top-12 -right-12 size-52 rounded-full bg-white/20 blur-3xl" />
        <div aria-hidden className="absolute -bottom-20 -left-14 size-60 rounded-full bg-black/30 blur-3xl" />

        {/* status bar + dynamic island */}
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 pt-3 text-[11px] font-semibold text-white" aria-hidden>
          <span>9:41</span>
          <span className="flex items-center gap-1"><Signal className="size-3" /><Wifi className="size-3" /><BatteryFull className="size-4" /></span>
        </div>
        <div className="absolute top-2.5 left-1/2 z-20 h-6 w-[5.5rem] -translate-x-1/2 rounded-full bg-black" aria-hidden />

        {/* feed tabs */}
        <div className="absolute inset-x-0 top-12 flex justify-center gap-5 text-[11px] font-medium text-white/70" aria-hidden>
          <span>Following</span>
          <span className="border-b-2 border-white pb-0.5 font-semibold text-white">For You</span>
        </div>

        {/* hero icon + reel beats */}
        <div className="absolute inset-x-0 top-[24%] flex flex-col items-center gap-5 px-6" aria-hidden>
          <span className="grid size-[4.75rem] place-items-center rounded-full border border-white/30 bg-white/15 shadow-xl shadow-black/20 backdrop-blur">
            <Icon className="size-9 text-white" strokeWidth={1.75} />
          </span>
          <ol className="flex w-full max-w-[13rem] flex-col gap-2">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center gap-2.5 rounded-full border border-white/20 bg-black/20 py-1.5 pr-4 pl-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/90 text-[10px] font-bold text-zinc-900">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>

        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.3),transparent_20%,transparent_58%,rgb(0_0_0/0.65))]" aria-hidden />

        {/* handle + caption */}
        <div className="absolute inset-x-4 bottom-9 text-white">
          <p className="text-[13px] font-semibold">@{handle}</p>
          <p className="mt-1 text-xs leading-snug text-white/90">{caption}</p>
        </div>

        {/* home indicator */}
        <div className="absolute bottom-2 left-1/2 h-1 w-24 -translate-x-1/2 rounded-full bg-white/70" aria-hidden />
      </div>
    </div>
  );
}
