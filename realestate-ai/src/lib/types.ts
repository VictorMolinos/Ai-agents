// ─── AUTH ────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "agency";
  agencyId?: string;
}

// ─── AGENCY ──────────────────────────────────────────────────────────────────
export interface Agency {
  id: string;
  name: string;
  email: string;
  phone: string;
  logo: string;
  website: string;
  plan: "starter" | "pro" | "enterprise";
  createdAt: string;
  metaAdAccountId: string;
  totalLeads: number;
  activeAds: number;
  totalProperties: number;
}

// ─── META ADS ────────────────────────────────────────────────────────────────
export type AdStatus = "active" | "paused" | "draft" | "completed";
export type AdObjective =
  | "LEAD_GENERATION"
  | "BRAND_AWARENESS"
  | "TRAFFIC"
  | "CONVERSIONS";
export type AdPlacement = "facebook" | "instagram" | "both";

export interface MetaAd {
  id: string;
  agencyId: string;
  name: string;
  status: AdStatus;
  objective: AdObjective;
  placement: AdPlacement;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  leads: number;
  ctr: number;
  cpl: number;
  startDate: string;
  endDate?: string;
  propertyId?: string;
  headline: string;
  body: string;
  imageUrl: string;
  createdAt: string;
}

// ─── PROPERTY ────────────────────────────────────────────────────────────────
export type PropertyType =
  | "house"
  | "apartment"
  | "penthouse"
  | "villa"
  | "land";
export type PropertyStatus =
  | "available"
  | "reserved"
  | "sold"
  | "off-market";

export interface Property {
  id: string;
  agencyId: string;
  title: string;
  description: string;
  type: PropertyType;
  status: PropertyStatus;
  price: number;
  bedrooms: number;
  bathrooms: number;
  area: number; // m²
  location: {
    city: string;
    neighborhood: string;
    state: string;
    country: string;
    lat: number;
    lng: number;
  };
  features: string[];
  images: string[];
  exclusive: boolean;
  luxury: boolean;
  listedAt: string;
  views: number;
  inquiries: number;
}

// ─── LEAD ────────────────────────────────────────────────────────────────────
export type LeadStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "proposal"
  | "closed"
  | "lost";
export type LeadSource = "meta_ad" | "organic" | "referral" | "website";

export interface Lead {
  id: string;
  agencyId: string;
  adId?: string;
  propertyId?: string;
  name: string;
  email: string;
  phone: string;
  status: LeadStatus;
  source: LeadSource;
  notes: string;
  budget?: number;
  createdAt: string;
  updatedAt: string;
}

// ─── ANALYTICS ───────────────────────────────────────────────────────────────
export interface DailyMetric {
  date: string;
  impressions: number;
  clicks: number;
  leads: number;
  spent: number;
}

export interface AgencyStats {
  totalImpressions: number;
  totalClicks: number;
  totalLeads: number;
  totalSpent: number;
  avgCTR: number;
  avgCPL: number;
  activeAds: number;
  activeProperties: number;
}

// ─── AI COPY ─────────────────────────────────────────────────────────────────
export interface CopyRequest {
  propertyId?: string;
  tone: "luxury" | "modern" | "family" | "investment";
  platform: "facebook" | "instagram";
  language: "en" | "es" | "pt";
  propertyTitle?: string;
  propertyPrice?: number;
  propertyType?: PropertyType;
  features?: string[];
  location?: string;
}

export interface GeneratedCopy {
  headline: string;
  body: string;
  cta: string;
  hashtags: string[];
}
