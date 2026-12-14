import type { Metadata } from 'next';
import { CalendarDays } from 'lucide-react';
import { ContactForm } from '@/components/forms/contact-form';
import { Button } from '@/components/ui/button';
import { env } from '@/config/env';

export const metadata: Metadata = { title: 'Contact', description: 'Questions about ReelPartner.ai? Send us a message or book a meeting.' };

export default function ContactPage() {
  return (
    <div className="container-page max-w-3xl py-16">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Contact us</h1>
      <p className="mt-3 text-muted-foreground">Questions about packages, custom projects or how it all works? Send us a message and we will get back to you.</p>
      {env.bookingUrl && (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border bg-card/60 p-4">
          <p className="flex-1 text-sm text-muted-foreground">Prefer to talk it through? Book a short meeting.</p>
          <Button asChild variant="outline">
            <a href={env.bookingUrl} target="_blank" rel="noopener noreferrer">
              <CalendarDays /> Book a meeting
            </a>
          </Button>
        </div>
      )}
      <div className="mt-8"><ContactForm /></div>
    </div>
  );
}
