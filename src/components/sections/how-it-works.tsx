import { FileText, Globe, Video } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Reveal, SectionHeading } from '@/components/ui/reveal';

const modes = [
  { icon: Video, title: 'Copy a reel you love', body: 'Send us a link or upload a reference reel. We capture its pacing and style and rebuild it around your product.' },
  { icon: Globe, title: 'Start from your website', body: 'Share your website address. We learn your brand, products and tone from it and turn them into a reel concept.' },
  { icon: FileText, title: 'Describe your business', body: 'No website or reference? Tell us about your business and audience in a few lines and we will take it from there.' },
];

export function HowItWorks() {
  return (
    <section id="ways-to-start" className="py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Three ways to start" title="However you begin, we meet you there" description="Choose the starting point that fits what you already have." />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {modes.map((m, i) => (
            <Reveal key={m.title} delay={i * 0.08}>
              <Card className="h-full p-6 transition-colors hover:border-violet-500/40">
                <div className="mb-4 grid size-11 place-items-center rounded-xl bg-violet-500/15 text-violet-300">
                  <m.icon className="size-5" aria-hidden />
                </div>
                <h3 className="text-lg font-semibold">{m.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{m.body}</p>
              </Card>
            </Reveal>
          ))}
        </div>

      </div>
    </section>
  );
}
