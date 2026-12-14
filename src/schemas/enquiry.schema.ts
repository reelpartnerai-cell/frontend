import { z } from 'zod';
import { isHttpUrl } from '@/utils/format';

const optionalText = (max: number) => z.string().trim().max(max, `Please keep this under ${max} characters`).optional();
const optionalUrl = z
  .string()
  .trim()
  .refine((v) => v === '' || isHttpUrl(v), 'Please enter a full link starting with http:// or https://')
  .optional();

export const enquiryFormSchema = z
  .object({
    creationMode: z.enum(['REFERENCE_REEL', 'BUSINESS_WEBSITE', 'BUSINESS_DESCRIPTION']),
    businessName: z.string().trim().min(2, 'Please enter your business name').max(150),
    businessWebsite: optionalUrl,
    businessDescription: optionalText(3000),
    industry: z.string().trim().min(2, 'Please choose your industry'),
    productName: optionalText(150),
    referenceUrl: optionalUrl,
    referenceDescription: optionalText(2000),
    targetAudience: optionalText(500),
    targetCountry: optionalText(80),
    preferredLanguage: optionalText(40),
    videoDuration: z.string().optional(),
    marketingObjective: optionalText(200),
    additionalRequirements: optionalText(3000),
    customerName: z.string().trim().min(2, 'Please enter your name').max(100),
    customerEmail: z.string().trim().email('Please enter a valid email address').max(200),
    whatsappNumber: z
      .string()
      .trim()
      .refine((v) => v === '' || /^\+?[0-9 ()-]{7,24}$/.test(v), 'Please enter a valid number, including country code')
      .optional(),
    country: z.string().trim().min(2, 'Please enter your country'),
    preferredContactMethod: z.enum(['EMAIL', 'WHATSAPP', 'EITHER']),
    packageSlug: z.string().optional(),
    assetPermissionConfirmed: z.boolean(),
    consentGiven: z.boolean().refine((v) => v, 'Please agree so we can contact you about your request'),
  })
  .superRefine((v, ctx) => {
    const need = (path: keyof typeof v, message: string) => ctx.addIssue({ code: 'custom', path: [path], message });
    if (v.creationMode === 'BUSINESS_WEBSITE' && !v.businessWebsite) need('businessWebsite', 'Please enter your website address');
    if (v.creationMode === 'BUSINESS_DESCRIPTION' && (v.businessDescription ?? '').trim().length < 20) {
      need('businessDescription', 'Please describe your business in at least 20 characters');
    }
    if (v.preferredContactMethod === 'WHATSAPP' && !v.whatsappNumber) need('whatsappNumber', 'Please add your WhatsApp number');
  });

export type EnquiryFormValues = z.infer<typeof enquiryFormSchema>;

export const contactFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your name').max(100),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\+?[0-9 ()-]{6,24}$/.test(v), 'Please enter a valid phone number')
    .optional(),
  companyName: z.string().trim().max(120).optional(),
  subject: z.string().trim().min(2, 'Please add a subject').max(150),
  message: z.string().trim().min(10, 'Please write at least 10 characters').max(4000),
});
export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Please enter your password'),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Required'),
    newPassword: z.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{12,128}$/, 'Use 12+ characters with upper-case, lower-case and a number'),
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, { path: ['confirm'], message: 'Passwords do not match' });
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export const portfolioFormSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(1, 'Required').max(1000),
  industry: z.string().trim().min(1, 'Required').max(80),
  category: z.string().trim().min(1, 'Required').max(80),
  thumbnailUrl: z.string().trim().refine(isHttpUrl, 'Upload a thumbnail or paste a full URL'),
  videoUrl: z.string().trim().refine(isHttpUrl, 'Upload a video or paste a full URL'),
  duration: z.string().optional(),
  displayOrder: z.string().optional(),
  isConcept: z.boolean(),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
});
export type PortfolioFormValues = z.infer<typeof portfolioFormSchema>;

export const packageFormSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(1, 'Required').max(500),
  price: z.string().refine((v) => /^\d+(\.\d{1,2})?$/.test(v.trim()), 'Enter a price like 99 or 99.50'),
  packageType: z.enum(['ONE_TIME', 'MONTHLY', 'CUSTOM']),
  numberOfVideos: z.string().refine((v) => /^\d+$/.test(v.trim()), 'Whole number'),
  features: z.string(),
  displayOrder: z.string().refine((v) => /^\d+$/.test(v.trim()), 'Whole number'),
  isRecommended: z.boolean(),
  isActive: z.boolean(),
});
export type PackageFormValues = z.infer<typeof packageFormSchema>;
