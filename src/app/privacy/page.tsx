import type { Metadata } from 'next';
import { LegalPage } from '@/components/layout/legal';

export const metadata: Metadata = { title: 'Privacy policy' };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="13 December 2026">
      <p>This policy explains what personal information ReelPartner.ai collects through this website, why, and how it is handled. It is a starting-point template and should be reviewed by a qualified professional before launch.</p>
      <h2>Information we collect</h2>
      <ul>
        <li>Details you submit in a request form: name, email, WhatsApp number, country, business details and your preferences.</li>
        <li>Files you choose to upload (for example logos, product images, videos and brand guidelines).</li>
        <li>Messages you send through the contact form.</li>
        <li>Basic marketing attribution (UTM parameters) when you arrive from a campaign link.</li>
        <li>Anonymous usage analytics, only if analytics tools are enabled on this site.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To respond to your request, prepare a quote and produce your video.</li>
        <li>To email you a confirmation and contact you using the method you selected.</li>
        <li>To measure and improve our marketing and website.</li>
      </ul>
      <h2>Files you upload</h2>
      <p>Uploaded files are stored privately and are accessible only to authorised ReelPartner.ai administrators through short-lived secure links. Please only upload material you own or have permission to use.</p>
      <h2>Service providers</h2>
      <p>We use trusted providers to run the service, including cloud hosting, a managed database, Cloudinary for file storage and Resend for transactional email. They process data on our behalf.</p>
      <h2>Retention and your rights</h2>
      <p>We keep request data for as long as needed to provide the service and meet legal obligations. You can ask us to access, correct or delete your information at any time through the contact page.</p>
      <h2>Contact</h2>
      <p>Questions about this policy? Use the contact page and we will respond.</p>
    </LegalPage>
  );
}
