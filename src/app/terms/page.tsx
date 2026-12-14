import type { Metadata } from 'next';
import { LegalPage } from '@/components/layout/legal';

export const metadata: Metadata = { title: 'Terms of service' };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of service" updated="13 December 2026">
      <p>These terms govern your use of the ReelPartner.ai website and request process. They are a starting-point template and should be reviewed by a qualified professional before launch.</p>
      <h2>The service</h2>
      <p>ReelPartner.ai produces short-form marketing videos based on the information and materials you provide. Submitting a request form is an enquiry, not a binding order. Scope, price and payment are confirmed with you directly before any work begins.</p>
      <h2>Your content</h2>
      <ul>
        <li>You confirm you own, or have permission to use, everything you upload or link to.</li>
        <li>Reference reels are used for inspiration only; we do not copy third-party content.</li>
        <li>You must not submit unlawful, infringing or harmful material.</li>
      </ul>
      <h2>Pricing</h2>
      <p>Package prices shown on the website are in US dollars unless stated otherwise. We may change prices and packages at any time; the price confirmed with you applies to your order.</p>
      <h2>Revisions and delivery</h2>
      <p>Each package describes the revision rounds it includes. Delivery timing is agreed with you when your order is confirmed.</p>
      <h2>Liability</h2>
      <p>To the fullest extent permitted by law, ReelPartner.ai is not liable for indirect or consequential losses arising from use of the website or the videos produced. Nothing limits liability that cannot lawfully be limited.</p>
      <h2>Changes</h2>
      <p>We may update these terms from time to time. The date at the top shows when they were last changed.</p>
    </LegalPage>
  );
}
