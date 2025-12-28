
export enum UserRole {
  INDIVIDUAL = 'individual',
  AGENT = 'agent',
  ADMIN = 'admin',
}

export enum SubscriptionLevel {
  STANDARD = 'Standard',
  GOLD = 'Gold',
  ELITE = 'Elite',
}

export enum OperationType {
  RENT = 'rent',
  SALE = 'sale',
  VACATION = 'vacation',
}

export enum PropertyType {
  APARTMENT = 'apartment',
  HOUSE = 'house',
  COMMERCIAL = 'commercial',
  LAND = 'land',
  OFFICE = 'office',
  LEVEL_VILLA = 'level_villa',
  BUNGALOW = 'bungalow',
}

export enum ListingStatus {
  PENDING = 'pending',
  PUBLISHED = 'published',
  REJECTED = 'rejected',
  ARCHIVED = 'archived',
}

export interface NeighborhoodStats {
  average_price_sqm: number;
  price_trend: 'up' | 'down' | 'stable';
  safety_score: number;
}

export interface ListingStats {
  views: number;
  phone_clicks: number;
  saves: number;
  reach_score: number;
  hot_score: number;
  trust_score: number; // Nouveau: Score de confiance (0-100)
  origin_data?: { city: string; count: number }[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  location: string;
  role: UserRole;
  subscription_level: SubscriptionLevel;
  wallet_balance: number;
  verification_status: 'none' | 'pending' | 'verified';
}

export interface City {
  id: number;
  name: string;
}

export interface Listing {
  id: number;
  slug: string;
  title: string;
  description: string;
  operation_type: OperationType;
  property_type: PropertyType;
  price: number;
  price_unit: string;
  price_period: 'total' | 'per_month' | 'per_day';
  surface: number;
  rooms: number;
  bathrooms: number;
  status: ListingStatus;
  is_boosted: boolean;
  market_analysis?: string;
  neighborhood?: NeighborhoodStats; // Nouveau: Stats de quartier
  stats?: ListingStats;
  user: User;
  city: City;
  images: { id: number; path: string; is_cover: boolean }[];
  created_at: string;
  amenities: string[];
}
