import { EnquiryForm } from '@/components/forms/enquiry-form';
import { CtaBand } from '@/components/sections/cta-band';
import { Faq } from '@/components/sections/faq';
import { Hero } from '@/components/sections/hero';
import { Examples, Features, IndustryMarquee, Research, SimpleSteps, Timeline } from '@/components/sections/showcase';
import { HowItWorks } from '@/components/sections/how-it-works';
import { Portfolio } from '@/components/sections/portfolio';
import { Pricing } from '@/components/sections/pricing';
import { BRAND } from '@/constants';
import { env } from '@/config/env';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: BRAND.name,
  url: env.appUrl,
  slogan: BRAND.tagline,
  description: BRAND.description,
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <IndustryMarquee />
      <SimpleSteps />
      <Research />
      <Examples />
      <Timeline />
      <Features />
      <HowItWorks />
      <Portfolio />
      <Pricing />
      <EnquiryForm />
      <Faq />
      <CtaBand />
    </>
  );
}
