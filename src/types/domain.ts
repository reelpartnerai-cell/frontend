export type UserRole = 'SUPER_ADMIN' | 'ADMIN';
export type CreationMode = 'REFERENCE_REEL' | 'BUSINESS_WEBSITE' | 'BUSINESS_DESCRIPTION';
export type ContactMethod = 'EMAIL' | 'WHATSAPP' | 'EITHER';
export type EnquiryStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'IN_DISCUSSION' | 'CONFIRMED' | 'IN_PRODUCTION' | 'DELIVERED' | 'CANCELLED';
export type AssetType = 'BUSINESS_LOGO' | 'PRODUCT_IMAGE' | 'PRODUCT_VIDEO' | 'REFERENCE_VIDEO' | 'BRAND_GUIDELINE' | 'OTHER';
export type PackageType = 'ONE_TIME' | 'MONTHLY' | 'CUSTOM';
export type ContactMessageStatus = 'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED';

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface AdminUserRow extends AdminUser {
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface PricingPackage {
  slug: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  packageType: PackageType;
  numberOfVideos: number;
  features: string[];
  isRecommended: boolean;
}

export interface AdminPackage extends PricingPackage {
  id: string;
  isActive: boolean;
  displayOrder: number;
}

export interface PortfolioItem {
  slug: string;
  title: string;
  description: string;
  industry: string;
  category: string;
  thumbnailUrl: string;
  videoUrl: string;
  duration: number | null;
  isConcept: boolean;
  isFeatured: boolean;
}

export interface AdminPortfolioItem extends PortfolioItem {
  id: string;
  isPublished: boolean;
  displayOrder: number;
}

export interface EnquiryListItem {
  id: string;
  referenceNumber: string;
  customerName: string;
  businessName: string;
  customerEmail: string;
  whatsappNumber: string | null;
  country: string;
  industry: string;
  creationMode: CreationMode;
  status: EnquiryStatus;
  createdAt: string;
  package: { name: string; slug: string } | null;
  assignedTo: { id: string; fullName: string } | null;
}

export interface EnquiryAsset {
  id: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  assetType: AssetType;
  createdAt: string;
}

export interface EnquiryNotification {
  id: string;
  recipient: string;
  notificationType: string;
  deliveryStatus: 'PENDING' | 'SENT' | 'FAILED' | 'SKIPPED';
  retryCount: number;
  lastError: string | null;
  createdAt: string;
}

export interface EnquiryDetail extends Omit<EnquiryListItem, 'package' | 'assignedTo'> {
  businessWebsite: string | null;
  businessDescription: string | null;
  productName: string | null;
  referenceUrl: string | null;
  referenceDescription: string | null;
  targetAudience: string | null;
  targetCountry: string | null;
  preferredLanguage: string | null;
  videoDuration: number | null;
  marketingObjective: string | null;
  additionalRequirements: string | null;
  preferredContactMethod: ContactMethod;
  consentGiven: boolean;
  assetPermissionConfirmed: boolean;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  package: { id: string; name: string; slug: string; price: number; currency: string } | null;
  assignedTo: { id: string; fullName: string; email: string } | null;
  assets: EnquiryAsset[];
  notifications: EnquiryNotification[];
}

export interface EnquiryNote {
  id: string;
  content: string;
  createdAt: string;
  admin: { id: string; fullName: string } | null;
}

export interface StatusHistoryEntry {
  id: string;
  previousStatus: EnquiryStatus | null;
  newStatus: EnquiryStatus;
  createdAt: string;
  changedBy: { id: string; fullName: string } | null;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  companyName: string | null;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  createdAt: string;
}

export interface DashboardStats {
  totalEnquiries: number;
  newEnquiries: number;
  contacted: number;
  confirmed: number;
  inProduction: number;
  delivered: number;
  byStatus: Record<EnquiryStatus, number>;
  unreadContactMessages: number;
  recentEnquiries: { id: string; referenceNumber: string; customerName: string; businessName: string; status: EnquiryStatus; createdAt: string }[];
}

export interface UploadAuthorization {
  provider: 'local' | 'cloudinary';
  url: string;
  method: 'POST';
  fileField: string;
  fields: Record<string, string>;
  expiresAt: string;
}
