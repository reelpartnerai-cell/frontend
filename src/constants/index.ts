export const BRAND = {
  name: 'ReelPartner.ai',
  tagline: 'Your AI Video Marketing Partner.',
  description: 'ReelPartner.ai turns your product, website or favourite reel into scroll-stopping short-form video marketing - produced for you, ready to post.',
} as const;

export const NAV_LINKS = [
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#portfolio', label: 'Portfolio' },
  { href: '/#pricing', label: 'Pricing' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
] as const;

export const ENQUIRY_STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'IN_DISCUSSION', 'CONFIRMED', 'IN_PRODUCTION', 'DELIVERED', 'CANCELLED'] as const;

export const STATUS_LABELS: Record<string, string> = {
  NEW: 'New', CONTACTED: 'Contacted', QUALIFIED: 'Qualified', IN_DISCUSSION: 'In discussion',
  CONFIRMED: 'Confirmed', IN_PRODUCTION: 'In production', DELIVERED: 'Delivered', CANCELLED: 'Cancelled',
};

export const CREATION_MODE_LABELS: Record<string, string> = {
  REFERENCE_REEL: 'Reference reel', BUSINESS_WEBSITE: 'Business website', BUSINESS_DESCRIPTION: 'Business description',
};

export const INDUSTRIES = [
  'Fashion & Apparel', 'Beauty & Personal Care', 'Food & Beverage', 'Restaurants & Cafes', 'Health & Fitness', 'Real Estate',
  'E-commerce & Retail', 'Education & Coaching', 'Technology & SaaS', 'Travel & Hospitality', 'Automotive', 'Professional Services', 'Other',
] as const;

export const LANGUAGES = ['English', 'Urdu', 'Hindi', 'Arabic', 'Spanish', 'French', 'Other'] as const;

export const DURATIONS = [
  { value: '15', label: '15 seconds' }, { value: '30', label: '30 seconds' }, { value: '45', label: '45 seconds' }, { value: '60', label: '60 seconds' },
] as const;

export const OBJECTIVES = ['Brand awareness', 'Product launch', 'Drive sales', 'Generate leads', 'Grow followers', 'Promote an offer'] as const;

export const ASSET_TYPE_LABELS: Record<string, string> = {
  BUSINESS_LOGO: 'Business logo', PRODUCT_IMAGE: 'Product image', PRODUCT_VIDEO: 'Product video',
  REFERENCE_VIDEO: 'Reference video', BRAND_GUIDELINE: 'Brand guideline (PDF)', OTHER: 'Other file',
};

/** Mirrors the backend rules so users get instant feedback (the server remains the authority). */
export const UPLOAD_RULES: Record<string, { accept: string[]; maxMb: number }> = {
  BUSINESS_LOGO: { accept: ['image/png', 'image/jpeg', 'image/webp'], maxMb: 5 },
  PRODUCT_IMAGE: { accept: ['image/png', 'image/jpeg', 'image/webp'], maxMb: 10 },
  PRODUCT_VIDEO: { accept: ['video/mp4', 'video/quicktime', 'video/webm'], maxMb: 100 },
  REFERENCE_VIDEO: { accept: ['video/mp4', 'video/quicktime', 'video/webm'], maxMb: 100 },
  BRAND_GUIDELINE: { accept: ['application/pdf'], maxMb: 20 },
  OTHER: { accept: ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'], maxMb: 10 },
};
export const MAX_FILES = 10;
