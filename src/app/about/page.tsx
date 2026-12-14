import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BRAND } from '@/constants';

export const metadata: Metadata = { title: 'About', description: BRAND.description };

export default function AboutPage() {
  return (
    <div className="container-page max-w-3xl py-16">
      <h1 className="font-display text-4xl font-semibold tracking-tight">About ReelPartner.ai</h1>
      <p className="mt-2 text-violet-300">{BRAND.tagline}</p>
      <div className="mt-8 space-y-5 text-muted-foreground">
        <p>Short-form video is where customers discover brands, but most small businesses do not have the time or team to produce it consistently.</p>
        <p>ReelPartner.ai is your AI video marketing partner. You tell us what you sell - by sharing a reel you admire, your website, or a short description - and we turn it into on-brand vertical reels that are ready to post on Instagram, TikTok, YouTube Shorts and Facebook.</p>
        <p>We keep it simple: fixed package prices, no sign-up, and a real person on the other end of your request.</p>
      </div>
      <Button asChild className="mt-8" size="lg"><Link href="/#start">Get my reel</Link></Button>
    </div>
  );
}
