export type SupportedLocale = 'ru' | 'tj' | 'en';

export interface LocalizedText {
  ru: string;
  tj: string;
  en: string;
}

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  displayOrder: number;
  isActive: boolean;
  isDemo?: boolean;
  createdAt?: string | number | null;
  updatedAt?: string | number | null;
}

export interface ServiceItem {
  id: string;
  slug: string;
  categoryId: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  description: LocalizedText;
  price: number;
  currency: 'TJS';
  durationMinutes: number;
  imageUrl: string;
  masterIds: string[];
  isPublished: boolean;
  isFeatured?: boolean;
  displayOrder: number;
  isDemo?: boolean;
  createdAt?: string | number | null;
  updatedAt?: string | number | null;
}

export interface MasterScheduleDay {
  enabled: boolean;
  start: string;
  end: string;
  breakStart?: string;
  breakEnd?: string;
}

export interface MasterAvailability {
  workingHours: Record<'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun', MasterScheduleDay>;
  daysOff: string[];
  unavailablePeriods: Array<{
    date: string;
    start: string;
    end: string;
    reason?: string;
  }>;
  updatedAt?: number | null;
}

export interface MasterProfile {
  id: string;
  slug: string;
  name: string;
  position: LocalizedText;
  biography: LocalizedText;
  experienceYears: number;
  specializations: string[];
  serviceIds: string[];
  portraitUrl: string;
  portfolioUrls: string[];
  isActive: boolean;
  displayOrder: number;
  isDemo?: boolean;
  availability?: MasterAvailability;
  createdAt?: string | number | null;
  updatedAt?: string | number | null;
}

export interface GalleryItem {
  id: string;
  title: LocalizedText;
  caption: LocalizedText;
  category: string;
  imageUrl: string;
  isPublished: boolean;
  displayOrder: number;
  aspect: 'tall' | 'wide' | 'square';
  isDemo?: boolean;
  createdAt?: string | number | null;
  updatedAt?: string | number | null;
}

export interface ReviewItem {
  id: string;
  authorName: string;
  rating: number;
  text: LocalizedText;
  serviceName: LocalizedText;
  isPublished: boolean;
  createdAtLabel: string;
  isDemo?: boolean;
}

export interface StudioSettings {
  brandName: string;
  logoUrl: string;
  heroImageUrl: string;
  interiorImageUrl: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  telegramHandle: string;
  address: LocalizedText;
  building: string;
  city: LocalizedText;
  mapsUrl: string;
  workingHours: LocalizedText;
  heroHeadline: LocalizedText;
  heroSubtitle: LocalizedText;
  aboutIntro: LocalizedText;
  updatedAt?: string | number | null;
}

export type BookingStatus =
  | 'new'
  | 'contacted'
  | 'waiting'
  | 'confirmed'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export interface LocalClient {
  id: string;
  fullName: string;
  phone: string;
  telegram?: string;
  notes: string;
  totalVisits: number;
  lastVisitDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LocalBooking {
  id: string;
  clientId?: string;
  clientName: string;
  clientPhone: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  durationMinutes: number;
  masterId: string;
  masterName: string;
  date: string;
  time: string;
  confirmedTime?: string;
  status: BookingStatus;
  notes: string;
  source: 'telegram_manual' | 'phone' | 'walk_in';
  createdAt: string;
  updatedAt: string;
}

export type QuickReplyCategory =
  | 'greeting'
  | 'clarification'
  | 'scheduling'
  | 'confirmation'
  | 'follow_up';

export interface QuickReplyTemplate {
  id: string;
  title: string;
  category: QuickReplyCategory;
  body: string;
  updatedAt: string;
}

export interface CrmBackupPayload {
  schemaVersion: 1;
  exportedAt: string;
  source: 'mijmary-rose-local-crm';
  clients: LocalClient[];
  bookings: LocalBooking[];
  quickReplies: QuickReplyTemplate[];
}

export interface AdminAuditEntry {
  id: string;
  action: string;
  entityType: 'service' | 'master' | 'category' | 'gallery' | 'review' | 'settings' | 'availability';
  entityId: string;
  summary: string;
  actorEmail: string;
  createdAt: string;
}
