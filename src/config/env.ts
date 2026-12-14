/** Public (browser-safe) configuration. Never put secrets in NEXT_PUBLIC_* variables. */
export const env = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1',
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL ?? '',
  gaId: process.env.NEXT_PUBLIC_GA_ID ?? '',
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '',
  linkedinPartnerId: process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID ?? '',
  clarityId: process.env.NEXT_PUBLIC_CLARITY_ID ?? '',
} as const;
