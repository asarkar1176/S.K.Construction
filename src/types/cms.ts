export type PageRoute =
  | '/'
  | '/about'
  | '/services'
  | '/projects'
  | '/blog'
  | '/contact'
  | '/admin';

export interface ThemeSettings {
  primaryNavy: string;
  charcoal: string;
  accentGold: string;
  surfaceTint: string;
  displayFont: 'Outfit' | 'Plus Jakarta Sans' | 'Playfair Display';
  bodyFont: 'DM Sans' | 'Public Sans' | 'Plus Jakarta Sans';
  layoutDensity: 'standard' | 'spacious';
}

export interface StatItem {
  id: string;
  label: string;
  value: string;
  unit: string;
  context: string;
}

export interface NavItem {
  id: string;
  label: string;
  slug: PageRoute;
  visible: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  specialty: string;
  experience: string;
  bio: string;
}

export interface SiteConfig {
  brandName: string;
  logoText: string;
  logoSvg?: string;
  tagline: string;
  theme: ThemeSettings;
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCtaText: string;
    primaryCtaTarget: PageRoute;
    secondaryCtaText: string;
    secondaryCtaTarget: PageRoute;
    bannerImageUrl: string;
    bannerImageAlt: string;
  };
  intro: {
    title: string;
    description: string;
    highlightQuote: string;
  };
  about: {
    title: string;
    subtitle: string;
    profileText: string;
    mission: string;
    vision: string;
    values: Array<{ title: string; description: string }>;
    experienceYears: string;
    bannerImageUrl: string;
    bannerImageAlt: string;
    team: TeamMember[];
  };
  stats: StatItem[];
  navigation: NavItem[];
  footer: {
    companySummary: string;
    copyrightText: string;
    privacyPolicyTitle: string;
    privacyPolicyContent: string;
    quickLinks: Array<{ label: string; slug: PageRoute }>;
  };
  contact: {
    email: string;
    phone: string;
    whatsappNumber: string;
    address: string;
    officeHours: string;
    mapEmbedQuery: string;
    mapLatitude: string;
    mapLongitude: string;
    socialLinks: {
      facebook: string;
      instagram: string;
      linkedin: string;
      whatsapp: string;
    };
  };
  seo: {
    homeTitle: string;
    homeDescription: string;
    aboutTitle: string;
    aboutDescription: string;
    servicesTitle: string;
    servicesDescription: string;
    projectsTitle: string;
    projectsDescription: string;
    blogTitle: string;
    blogDescription: string;
    contactTitle: string;
    contactDescription: string;
    ogImageUrl: string;
  };
  pagesContent: {
    servicesIntro: string;
    projectsIntro: string;
    blogIntro: string;
    contactIntro: string;
  };
}

export interface ServiceItem {
  id: string;
  order: number;
  numberLabel: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  deliverables: string[];
  iconName: string;
  imageUrl: string;
  imageAlt: string;
  featured: boolean;
}

export type ProjectCategory =
  | 'Construction Management'
  | 'General Contracting'
  | 'Property Development'
  | 'Residential'
  | 'Commercial'
  | 'Renovation';

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory;
  status: 'Ongoing' | 'Completed';
  location: string;
  completionDate: string;
  areaSqFt: string;
  summary: string;
  description: string;
  clientName: string;
  metrics: string;
  imageUrl: string;
  imageAlt: string;
  seoTitle: string;
  seoDescription: string;
  featured: boolean;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  authorName: string;
  authorRole: string;
  publishedDate: string;
  status: 'draft' | 'published';
  imageUrl: string;
  imageAlt: string;
  seoTitle: string;
  seoDescription: string;
  readTime: string;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  role: string;
  organization: string;
  projectType: string;
  quote: string;
  outcomeMetric: string;
  featured: boolean;
}

export interface MediaAsset {
  id: string;
  title: string;
  type: 'image' | 'svg';
  url: string;
  svgContent: string;
  altText: string;
  category: string;
  createdAt?: string;
  createdBy?: string;
}

export interface EnquiryItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  serviceType: string;
  projectBudget: string;
  message: string;
  status: 'new' | 'reviewed' | 'quoted' | 'archived';
  createdAt?: string;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin';
  createdAt?: string;
}
