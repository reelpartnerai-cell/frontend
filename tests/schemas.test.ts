import { describe, expect, it } from 'vitest';
import { changePasswordSchema, contactFormSchema, enquiryFormSchema } from '@/schemas/enquiry.schema';

const base = {
  creationMode: 'BUSINESS_DESCRIPTION', businessName: 'Acme', businessDescription: 'We roast single-origin coffee for home brewers.', industry: 'Food',
  customerName: 'Jane', customerEmail: 'jane@example.com', country: 'US', preferredContactMethod: 'EMAIL', assetPermissionConfirmed: false, consentGiven: true,
};
const issues = (v: unknown) => {
  const r = enquiryFormSchema.safeParse(v);
  return r.success ? [] : r.error.issues.map((i) => i.path.join('.'));
};

describe('enquiryFormSchema', () => {
  it('accepts a valid description-mode request', () => expect(issues(base)).toEqual([]));

  it.each([
    ['website mode needs a website', { creationMode: 'BUSINESS_WEBSITE' }, 'businessWebsite'],
    ['description mode needs 20+ chars', { businessDescription: 'short' }, 'businessDescription'],
    ['whatsapp preference needs a number', { preferredContactMethod: 'WHATSAPP' }, 'whatsappNumber'],
    ['bad email', { customerEmail: 'nope' }, 'customerEmail'],
    ['consent required', { consentGiven: false }, 'consentGiven'],
    ['javascript: url rejected', { creationMode: 'BUSINESS_WEBSITE', businessWebsite: 'javascript:alert(1)' }, 'businessWebsite'],
    ['bad phone', { whatsappNumber: 'abc' }, 'whatsappNumber'],
  ])('%s', (_n, over, path) => expect(issues({ ...base, ...over })).toContain(path));

  it('accepts website mode with a valid URL', () => expect(issues({ ...base, creationMode: 'BUSINESS_WEBSITE', businessWebsite: 'https://acme.com' })).toEqual([]));
  it('reference mode does not require a description', () => expect(issues({ ...base, creationMode: 'REFERENCE_REEL', businessDescription: '' })).toEqual([]));
});

describe('contactFormSchema', () => {
  it('validates required fields', () => {
    const r = contactFormSchema.safeParse({ fullName: '', email: 'x', subject: '', message: 'short' });
    expect(r.success).toBe(false);
  });
});

describe('changePasswordSchema', () => {
  it('enforces the password policy and confirmation', () => {
    expect(changePasswordSchema.safeParse({ currentPassword: 'a', newPassword: 'weak', confirm: 'weak' }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ currentPassword: 'a', newPassword: 'Strong-Password-1', confirm: 'different' }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ currentPassword: 'a', newPassword: 'Strong-Password-1', confirm: 'Strong-Password-1' }).success).toBe(true);
  });
});
