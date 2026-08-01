/// <reference types="@testing-library/jest-dom" />
import { render, screen } from "@testing-library/react";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import type { Vehicle } from "@/types";

// Mock framer-motion to avoid animation issues in tests
jest.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));

const mockVehicle: Vehicle = {
  id: "test-id-123",
  vin: "1HGCM82633A123456",
  brand: { id: "b1", name: "Toyota", slug: "toyota", logo_url: null, description: null, country: "Japan", is_active: true, display_order: 0, created_at: "2024-01-01" },
  model: { id: "m1", brand_id: "b1", name: "Camry", slug: "camry", is_active: true },
  category: null,
  year: 2022,
  mileage: 15000,
  transmission: "automatic",
  fuel_type: "gasoline",
  body_type: "sedan",
  drive_type: "fwd",
  color: "Black",
  engine: "2.5L I4",
  horsepower: 203,
  seats: 5,
  doors: 4,
  price: "45000",
  negotiable: false,
  currency: "USD",
  condition: "excellent",
  status: "available",
  import_country: "USA",
  arrival_date: null,
  description: "Test vehicle",
  features: null,
  slug: "2022-toyota-camry-black",
  is_featured: false,
  is_sold: false,
  views_count: 42,
  images: [],
  vehicle_features: [],
  created_at: "2024-01-01T00:00:00Z",
};

describe("VehicleCard", () => {
  it("renders vehicle name", () => {
    render(<VehicleCard vehicle={mockVehicle} />);
    expect(screen.getByText(/Toyota Camry/i)).toBeInTheDocument();
  });

  it("renders the year", () => {
    render(<VehicleCard vehicle={mockVehicle} />);
    expect(screen.getByText(/2022/i)).toBeInTheDocument();
  });

  it("shows import country", () => {
    render(<VehicleCard vehicle={mockVehicle} />);
    expect(screen.getByText(/USA/i)).toBeInTheDocument();
  });

  it("has a View Details link", () => {
    render(<VehicleCard vehicle={mockVehicle} />);
    const link = screen.getByRole("link", { name: /view details/i });
    expect(link).toHaveAttribute("href", `/vehicles/${mockVehicle.slug}`);
  });

  it("shows Available badge for available vehicles", () => {
    render(<VehicleCard vehicle={mockVehicle} />);
    expect(screen.getByText(/available/i)).toBeInTheDocument();
  });
});
