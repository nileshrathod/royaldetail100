export type ThemeMode = 'light' | 'dark';
export type AccentPreset = 'champagne' | 'silver' | 'bronze';
export type PublishStatus = 'published' | 'draft' | 'archived';

export interface SiteSettings {
  businessName: string;
  googleBusinessProfileName: string;
  logoUrl: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  defaultOgImage: string;
  defaultTheme: ThemeMode;
  accentPreset: AccentPreset;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLinkLabel: string;
  announcementLinkUrl: string;
  headerCtaLabel: string;
  headerCtaPath: string;
  footerDescription: string;
  copyrightText: string;
  googleSiteVerification?: string;
  bingSiteVerification?: string;
}

export interface HoursEntry {
  id: string;
  dayLabel: string;
  schemaDays: string[];
  opens: string;
  closes: string;
  displayHours: string;
}

export interface ContactSettings {
  phoneConfirmed: boolean;
  phoneDisplay: string;
  whatsappConfirmed: boolean;
  whatsappNumber: string;
  whatsappDisplay: string;
  defaultWhatsappMessage: string;
  emailConfirmed: boolean;
  email: string;
  addressConfirmed: boolean;
  streetAddress: string;
  suburb: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  googleMapsDirectionsUrl: string;
  latitude: number | null;
  longitude: number | null;
  serviceAreaConfirmed: boolean;
  confirmedAreas: string[];
  hoursConfirmed: boolean;
  hoursNotice: string;
  schedule: HoursEntry[];
  contactPageHeading: string;
  contactPageIntro: string;
  quoteCtaLabel: string;
}

export type SocialPlatform = 'instagram' | 'facebook' | 'tiktok' | 'youtube' | 'other';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  displayName: string;
  url: string;
  visible: boolean;
  showInHeader: boolean;
  showInFooter: boolean;
  showInContact: boolean;
  order: number;
}

export interface NavItem {
  id: string;
  label: string;
  path: string;
  visible: boolean;
  order: number;
  isSystemProtected?: boolean;
  children?: NavItem[];
}

export interface NavigationSettings {
  headerItems: NavItem[];
  footerStudioItems: NavItem[];
}

export interface ServiceProcessStep {
  stepNumber: string;
  title: string;
  description: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface ServiceRecord {
  id: string;
  number: string;
  slug: string;
  path: string;
  name: string;
  shortName: string;
  categoryLabel: string;
  heroSummary: string;
  cardSummary: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  whatItIs: string[];
  whoItBenefits: {
    heading: string;
    detail: string;
  }[];
  processSteps: ServiceProcessStep[];
  maintenanceConsiderations: string[];
  quoteChecklist: string[];
  faqs: FaqEntry[];
  whatsappPrefill: string;
  status: PublishStatus;
  order: number;
}

export interface GalleryCategoryItem {
  id: string;
  slug: string;
  name: string;
  visible: boolean;
  order: number;
}

export interface GalleryImageItem {
  id: string;
  categorySlug: string;
  projectGroup: string;
  title: string;
  caption: string;
  altText: string;
  projectDescription: string;
  imageUrl: string;
  aspect: '16:9' | '4:3';
  isDemoAsset: boolean;
  status: PublishStatus;
  order: number;
}

export interface ComparisonItem {
  id: string;
  serviceCategorySlug: string;
  serviceCategoryLabel: string;
  title: string;
  description: string;
  vehicleDetails: string;
  projectDate: string;
  beforeImageUrl: string;
  beforeAltText: string;
  afterImageUrl: string;
  afterAltText: string;
  initialPosition: number;
  isDemoAsset: boolean;
  status: PublishStatus;
  order: number;
}

export interface PageSeoEntry {
  path: string;
  label: string;
  seoTitle: string;
  metaDescription: string;
  canonicalPath: string;
  noIndex: boolean;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  focusKeyword?: string;
  secondaryKeywords?: string[];
}

export interface HomePageContent {
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroImageAlt: string;
  heroOverlayOpacity: number;
  heroPrimaryCtaLabel: string;
  heroPrimaryCtaPath: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaPath: string;
  servicesHeading: string;
  servicesIntro: string;
  comparisonHeading: string;
  comparisonIntro: string;
  standardsHeading: string;
  standardsIntro: string;
  processHeading: string;
  processIntro: string;
  faqs: FaqEntry[];
}

export interface AboutPageContent {
  kicker: string;
  heading: string;
  introParagraphs: string[];
  heroImage: string;
  heroImageCaption: string;
  pillars: {
    number: string;
    title: string;
    description: string;
  }[];
  verificationNoticeHeading: string;
  verificationNoticeBody: string;
}

export interface PrivacyPolicySection {
  id: string;
  heading: string;
  body: string;
}

export interface PrivacyPageContent {
  effectiveNotice: string;
  sections: PrivacyPolicySection[];
}

export interface BlogArticleImage {
  id: string;
  imageUrl: string;
  altText: string;
  caption: string;
  /** 1-based H2 section index after which this figure renders (0 renders after intro) */
  afterSectionIndex: number;
  order: number;
  isIllustrativeAsset: boolean;
}

export interface BlogPostItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  publishedAt: string;
  updatedAt?: string;
  category: string;
  tags: string[];
  featuredImage: string;
  featuredImageAlt: string;
  featuredImageCaption: string;
  /** Additional inline photographs rendered at specific section breaks inside the article */
  articleImages?: BlogArticleImage[];
  /** Transparent image origin and licensing summary for auditability in /admin */
  imageSourceNote?: string;
  /** True when image originates from external bundle pending explicit owner rights verification */
  imageOwnershipPendingVerification: boolean;
  status: PublishStatus;
  originalUrl: string;
  relatedSlugs: string[];
  relatedServicePath?: string;
  seoTitle: string;
  seoDescription: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  canonicalPath?: string;
  noIndex?: boolean;
  readingTimeMinutes: number;
}

export interface CmsState {
  version: number;
  updatedAt: string;
  siteSettings: SiteSettings;
  contact: ContactSettings;
  socialLinks: SocialLinkItem[];
  navigation: NavigationSettings;
  homePage: HomePageContent;
  aboutPage: AboutPageContent;
  privacyPage: PrivacyPageContent;
  services: ServiceRecord[];
  galleryCategories: GalleryCategoryItem[];
  galleryImages: GalleryImageItem[];
  comparisons: ComparisonItem[];
  blogPosts: BlogPostItem[];
  pageSeo: PageSeoEntry[];
}
