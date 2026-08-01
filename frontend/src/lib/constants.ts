/**
 * Application-wide constants
 */

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "Nolan Car Importer";
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// Pagination defaults
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Vehicle status labels
export const VEHICLE_STATUS_LABELS: Record<string, string> = {
  auction: "At Auction",
  purchased: "Purchased",
  shipping: "Shipping",
  port: "At Port",
  customs: "In Customs",
  warehouse: "In Warehouse",
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
  delivered: "Delivered",
};

// Lead status colours for UI
export const LEAD_STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-100 text-blue-800",
  contacted: "bg-yellow-100 text-yellow-800",
  qualified: "bg-purple-100 text-purple-800",
  proposal: "bg-orange-100 text-orange-800",
  negotiation: "bg-pink-100 text-pink-800",
  won: "bg-green-100 text-green-800",
  lost: "bg-red-100 text-red-800",
};

// Role display names
export const ROLE_LABELS: Record<string, string> = {
  guest: "Guest",
  customer: "Customer",
  sales_agent: "Sales Agent",
  inventory_manager: "Inventory Manager",
  marketing_manager: "Marketing Manager",
  finance_officer: "Finance Officer",
  customer_support: "Customer Support",
  general_manager: "General Manager",
  system_administrator: "System Administrator",
};

// Supported currencies
export const CURRENCIES = ["USD", "EUR", "GBP"] as const;
export type Currency = (typeof CURRENCIES)[number];

// Supported sort options for vehicles
export const VEHICLE_SORT_OPTIONS = [
  { value: "-created_at", label: "Newest First" },
  { value: "created_at", label: "Oldest First" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
  { value: "-year", label: "Year: Newest" },
  { value: "year", label: "Year: Oldest" },
  { value: "mileage", label: "Mileage: Lowest" },
] as const;
