/** Shared TypeScript types for the entire application */

// ---- Auth ----
export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  is_active: boolean;
  is_verified: boolean;
  roles: Role[];
  created_at: string;
  last_login: string | null;
}

export interface Role {
  id: string;
  name: string;
  display_name: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface LoginResponse {
  user: User;
  access_token: string;
  refresh_token: string;
  token_type: string;
}

// ---- Vehicles ----
export type TransmissionType = "manual" | "automatic" | "cvt" | "semi_automatic";
export type FuelType = "gasoline" | "diesel" | "hybrid" | "electric" | "plugin_hybrid";
export type BodyType = "sedan" | "suv" | "hatchback" | "coupe" | "convertible" | "wagon" | "truck" | "van" | "minivan";
export type DriveType = "fwd" | "rwd" | "awd" | "4wd";
export type VehicleCondition = "excellent" | "very_good" | "good" | "fair";
export type VehicleStatus = "auction" | "purchased" | "shipping" | "port" | "customs" | "warehouse" | "available" | "reserved" | "sold" | "delivered";

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  description: string | null;
  country: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
}

export interface VehicleModel {
  id: string;
  brand_id: string;
  name: string;
  slug: string;
  is_active: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon_url: string | null;
  is_active: boolean;
  display_order: number;
}

export interface VehicleImage {
  id: string;
  url: string;
  thumbnail_url: string | null;
  alt_text: string | null;
  display_order: number;
  is_primary: boolean;
}

export interface VehicleFeature {
  id: string;
  name: string;
  category: string;
  icon: string | null;
}

export interface Vehicle {
  id: string;
  vin: string;
  brand: Brand;
  model: VehicleModel;
  category: Category | null;
  year: number;
  mileage: number;
  transmission: TransmissionType;
  fuel_type: FuelType;
  body_type: BodyType;
  drive_type: DriveType;
  color: string;
  engine: string;
  horsepower: number | null;
  seats: number | null;
  doors: number | null;
  price: string;
  negotiable: boolean;
  currency: string;
  condition: VehicleCondition;
  status: VehicleStatus;
  import_country: string;
  arrival_date: string | null;
  description: string | null;
  features: Record<string, unknown> | null;
  slug: string;
  is_featured: boolean;
  is_sold: boolean;
  views_count: number;
  images: VehicleImage[];
  vehicle_features: VehicleFeature[];
  created_at: string;
  primary_image?: VehicleImage | null;
}

// ---- Reservation ----
export type ReservationStatus = "pending" | "confirmed" | "cancelled" | "expired" | "completed";

export interface Reservation {
  id: string;
  reservation_number: string;
  status: ReservationStatus;
  customer_note: string | null;
  admin_note: string | null;
  confirmed_at: string | null;
  cancelled_at: string | null;
  expires_at: string | null;
  created_at: string;
  user?: User;
  vehicle?: Vehicle;
}

// ---- Import Request ----
export type ImportRequestStatus =
  | "pending" | "reviewing" | "quoted" | "approved"
  | "in_progress" | "completed" | "cancelled" | "rejected";

export interface ImportRequest {
  id: string;
  request_number: string;
  status: ImportRequestStatus;
  brand: string;
  model: string;
  year: number;
  budget: string;
  currency: string;
  specifications: Record<string, unknown>;
  additional_notes: string | null;
  preferred_contact: string | null;
  admin_response: string | null;
  quoted_price: string | null;
  quoted_currency: string;
  estimated_delivery: string | null;
  reviewed_at: string | null;
  quoted_at: string | null;
  approved_at: string | null;
  completed_at: string | null;
  created_at: string;
}

// ---- Lead ----
export type LeadStatus = "new" | "contacted" | "qualified" | "proposal" | "negotiation" | "won" | "lost";
export type LeadSource = "website" | "phone" | "email" | "social_media" | "referral" | "walk_in" | "advertisement" | "other";
export type LeadPriority = "low" | "medium" | "high" | "urgent";

export interface Lead {
  id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone: string;
  company: string | null;
  status: LeadStatus;
  source: LeadSource;
  priority: LeadPriority;
  interest: string | null;
  budget: string | null;
  timeline: string | null;
  tags: string[] | null;
  next_follow_up: string | null;
  contacted_at: string | null;
  created_at: string;
}

// ---- Blog ----
export type PostStatus = "draft" | "published" | "scheduled" | "archived";

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  display_order: number;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  category: BlogCategory;
  featured_image: string | null;
  seo_title: string | null;
  seo_description: string | null;
  tags: string | null;
  status: PostStatus;
  is_featured: boolean;
  views_count: number;
  read_time: number | null;
  published_at: string | null;
  created_at: string;
}

// ---- Notification ----
export interface Notification {
  id: string;
  title: string;
  message: string;
  notification_type: "info" | "success" | "warning" | "error";
  channel: "in_app" | "email" | "sms" | "whatsapp";
  is_read: boolean;
  read_at: string | null;
  action_url: string | null;
  created_at: string;
}

// ---- API response wrappers ----
export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
export type PaginatedApiResponse<T> = ApiSuccess<PaginatedData<T>>;
