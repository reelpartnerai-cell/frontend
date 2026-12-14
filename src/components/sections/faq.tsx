import { ChevronDown } from 'lucide-react';
import { Reveal, SectionHeading } from '@/components/ui/reveal';

const faqs = [
  { q: 'What do I need to provide?', a: 'Just your request details. Your logo, product photos, product videos or brand guidelines help a lot, but they are optional - you can also start from a reference reel, your website or a written description.' },
  { q: 'What does "reference reel" mean?', a: 'Send a link to (or upload) a reel whose style you like. We study its structure, pacing and mood, then recreate that approach around your own product and brand. Only share content you are allowed to use as inspiration.' },
  { q: 'Do I need to create an account?', a: 'No. Submit the request form and we will contact you using the method you choose. There is nothing to sign up for.' },
  { q: 'Are my uploaded files private?', a: 'Yes. Files are stored privately and are only accessible to the ReelPartner.ai team through short-lived secure links. They are never shown publicly.' },
  { q: 'Which file types can I upload?', a: 'Images (PNG, JPG, WebP) up to 10 MB, videos (MP4, MOV, WebM) up to 100 MB and PDF brand guidelines up to 20 MB.' },
  { q: 'How does pricing and payment work?', a: 'Packages have fixed prices shown above. After you submit a request we confirm scope and arrange payment with you directly - you are never charged on this website.' },
  { q: 'Can I request changes?', a: 'Each package lists the revision rounds it includes. Tell us what to adjust and we will update the reel.' },
  { q: 'Where can I post the finished reels?', a: 'Anywhere. Reels are delivered in vertical 9:16 format, suited to Instagram Reels, TikTok, YouTube Shorts and Facebook Reels.' },
];

export function Faq() {
  return (
    <section id="faq" className="py-20">
      <div className="container-page max-w-3xl">
        <SectionHeading eyebrow="FAQ" title="Questions, answered" />
        <Reveal className="mt-10 divide-y divide-border rounded-xl border bg-card/60">
          {faqs.map((f) => (
            <details key={f.q} className="group px-5 py-4 open:bg-accent/20">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <p className="mt-3 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
