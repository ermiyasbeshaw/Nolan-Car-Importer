import {
  formatPrice,
  formatMileage,
  formatDate,
  truncate,
  slugify,
  getInitials,
  capitalize,
  formatEnum,
  buildQueryString,
  timeAgo,
} from "@/lib/utils";

describe("formatPrice", () => {
  it("formats USD price correctly", () => {
    expect(formatPrice(45000, "USD")).toContain("45,000");
  });
  it("handles string amounts", () => {
    expect(formatPrice("12500.50", "USD")).toContain("12,501");
  });
});

describe("formatMileage", () => {
  it("formats mileage with km suffix", () => {
    expect(formatMileage(15000)).toBe("15,000 km");
  });
  it("formats zero mileage", () => {
    expect(formatMileage(0)).toBe("0 km");
  });
});

describe("truncate", () => {
  it("truncates long strings", () => {
    const result = truncate("Hello World", 5);
    expect(result).toBe("Hello...");
  });
  it("does not truncate short strings", () => {
    expect(truncate("Hi", 10)).toBe("Hi");
  });
});

describe("slugify", () => {
  it("converts to lowercase with hyphens", () => {
    expect(slugify("Toyota Camry 2024")).toBe("toyota-camry-2024");
  });
  it("removes special characters", () => {
    expect(slugify("BMW M3 (2023)!")).toBe("bmw-m3-2023");
  });
});

describe("getInitials", () => {
  it("returns two initials", () => {
    expect(getInitials("John Doe")).toBe("JD");
  });
  it("handles single name", () => {
    expect(getInitials("Admin")).toBe("AD");
  });
});

describe("capitalize", () => {
  it("capitalizes first letter", () => {
    expect(capitalize("hello")).toBe("Hello");
  });
  it("lowercases the rest", () => {
    expect(capitalize("WORLD")).toBe("World");
  });
});

describe("formatEnum", () => {
  it("converts snake_case to Title Case", () => {
    expect(formatEnum("plugin_hybrid")).toBe("Plugin Hybrid");
  });
  it("handles single word", () => {
    expect(formatEnum("automatic")).toBe("Automatic");
  });
});

describe("buildQueryString", () => {
  it("builds query string from object", () => {
    const result = buildQueryString({ page: 1, status: "active" });
    expect(result).toContain("page=1");
    expect(result).toContain("status=active");
  });
  it("omits undefined values", () => {
    const result = buildQueryString({ page: 1, status: undefined });
    expect(result).not.toContain("status");
  });
  it("returns empty string for empty object", () => {
    expect(buildQueryString({})).toBe("");
  });
});
