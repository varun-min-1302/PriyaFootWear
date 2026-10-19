import { parseSearchQuery } from "../queryParser";
import { rankProducts } from "../relevanceRanker";
import { Product } from "@/types/product";
import assert from "node:assert/strict";
import test, { describe, it } from "node:test";

const MOCK_PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Walkaroo Comfort Sandal WGP53283 Black",
    slug: "walkaroo-comfort-sandal-wgp53283-black",
    description: "Built for all-day walking and daily use with soft contoured footbed.",
    price: 349,
    category: "Sandals",
    sizes: ["6", "7", "8", "9", "10"],
    colors: ["Black"],
    images: ["/images/test1.png"],
    featured: true,
    newArrival: false,
    material: "PU Sole, Synthetic Straps",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "p2",
    name: "Stanfield EVA Flip-Flop Black",
    slug: "stanfield-eva-flip-flop-black",
    description: "Lightweight water-friendly chappals for home, daily wear, and rainy weather.",
    price: 329,
    category: "Slippers",
    sizes: ["7", "8", "9", "10"],
    colors: ["Black"],
    images: ["/images/test2.png"],
    featured: false,
    newArrival: true,
    material: "100% EVA Material",
    createdAt: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "p3",
    name: "Airgold Premium Buckle Toe-Loop Sandal - Brown",
    slug: "airgold-premium-buckle-toe-loop-sandal-brown",
    description: "Formal brown leather sandals suitable for office meetings and ethnic occasions.",
    price: 499,
    category: "Sandals",
    sizes: ["7", "8", "9"],
    colors: ["Brown"],
    images: ["/images/test3.png"],
    featured: true,
    newArrival: false,
    material: "PU Sole, Cushioned Leather Upper",
    createdAt: "2026-01-03T00:00:00.000Z",
  },
  {
    id: "p4",
    name: "Catwog Diagonal Cross-Strap Leather Slide - Tan",
    slug: "catwog-diagonal-cross-strap-leather-slide-tan",
    description: "Premium casual leather slides for relaxing and everyday walking.",
    price: 649,
    category: "Slippers",
    sizes: ["8", "9", "10", "11"],
    colors: ["Tan"],
    images: ["/images/test4.png"],
    featured: false,
    newArrival: false,
    material: "High-Grade Synthetic Leather",
    createdAt: "2026-01-04T00:00:00.000Z",
  },
  {
    id: "p5",
    name: "Ajantha Leather Belt - Brown",
    slug: "ajantha-leather-belt-brown",
    description: "Classic brown formal leather belt with brass buckle for office wear.",
    price: 299,
    category: "Belts",
    sizes: ["32", "34", "36", "38"],
    colors: ["Brown"],
    images: ["/images/test5.png"],
    featured: false,
    newArrival: false,
    createdAt: "2026-01-05T00:00:00.000Z",
  },
];

describe("Natural Language Query Parser", () => {
  it("parses 'Black slippers under ₹400'", () => {
    const parsed = parseSearchQuery("Black slippers under ₹400");
    assert.equal(parsed.category, "Slippers");
    assert.equal(parsed.color, "Black");
    assert.equal(parsed.maxPrice, 400);
  });

  it("parses 'Brown formal shoes for office'", () => {
    const parsed = parseSearchQuery("Brown formal shoes for office");
    assert.equal(parsed.color, "Brown");
    assert.equal(parsed.category, "Formal");
    assert.ok(parsed.useCases.includes("office"));
    assert.ok(parsed.useCases.includes("formal"));
  });

  it("parses 'Sandals size 9'", () => {
    const parsed = parseSearchQuery("Sandals size 9");
    assert.equal(parsed.category, "Sandals");
    assert.equal(parsed.size, "9");
  });

  it("parses 'Between ₹300 and ₹700'", () => {
    const parsed = parseSearchQuery("Between ₹300 and ₹700");
    assert.equal(parsed.minPrice, 300);
    assert.equal(parsed.maxPrice, 700);
  });

  it("parses 'Cheapest flip-flops'", () => {
    const parsed = parseSearchQuery("Cheapest flip-flops");
    assert.equal(parsed.category, "Slippers");
    assert.equal(parsed.sortBy, "price-asc");
  });

  it("parses 'Comfortable footwear for daily use'", () => {
    const parsed = parseSearchQuery("Comfortable footwear for daily use");
    assert.ok(parsed.useCases.includes("comfort"));
    assert.ok(parsed.useCases.includes("daily"));
  });

  it("handles conversational refinement: 'Show cheaper ones'", () => {
    const initial = parseSearchQuery("Black sandals under 600");
    const refined = parseSearchQuery("Show cheaper ones", initial);
    assert.equal(refined.category, "Sandals");
    assert.equal(refined.color, "Black");
    assert.equal(refined.sortBy, "price-asc");
    assert.ok(refined.maxPrice !== undefined && refined.maxPrice < 600);
  });

  it("handles conversational refinement: 'Only brown ones'", () => {
    const initial = parseSearchQuery("Sandals for walking");
    const refined = parseSearchQuery("Only brown ones", initial);
    assert.equal(refined.category, "Sandals");
    assert.equal(refined.color, "Brown");
    assert.ok(refined.useCases.includes("walking"));
  });

  it("handles empty and unrecognized queries cleanly", () => {
    const empty = parseSearchQuery("");
    assert.equal(empty.keywords.length, 0);
    assert.equal(empty.category, undefined);

    const gibberish = parseSearchQuery("xyzabc 12345");
    assert.ok(gibberish !== null);
  });

  it("parses 'Lightweight footwear for rainy weather'", () => {
    const parsed = parseSearchQuery("Lightweight footwear for rainy weather");
    assert.equal(parsed.category, undefined); // Does not force into a single category
    assert.ok(parsed.useCases.includes("lightweight"));
    assert.ok(parsed.useCases.includes("rainy"));
  });

  it("parses 'Show me size 9 sandals'", () => {
    const parsed = parseSearchQuery("Show me size 9 sandals");
    assert.equal(parsed.category, "Sandals");
    assert.equal(parsed.size, "9");
  });

  it("parses 'Cheapest black slippers'", () => {
    const parsed = parseSearchQuery("Cheapest black slippers");
    assert.equal(parsed.category, "Slippers");
    assert.equal(parsed.color, "Black");
    assert.equal(parsed.sortBy, "price-asc");
  });

  it("handles conversational refinement: 'Under ₹300 instead'", () => {
    const initial = parseSearchQuery("Black sandals");
    const refined = parseSearchQuery("Under ₹300 instead", initial);
    assert.equal(refined.category, "Sandals");
    assert.equal(refined.color, "Black");
    assert.equal(refined.maxPrice, 300);
  });

  it("handles conversational refinement: 'Show sandals instead'", () => {
    const initial = parseSearchQuery("Black slippers under 400");
    const refined = parseSearchQuery("Show sandals instead", initial);
    assert.equal(refined.category, "Sandals");
    assert.equal(refined.color, "Black");
    assert.equal(refined.maxPrice, 400);
  });

  it("recognizes regional synonyms like 'chappals' and 'hawai'", () => {
    const parsed = parseSearchQuery("Comfortable chappals for daily use");
    assert.equal(parsed.category, "Slippers");
    assert.ok(parsed.useCases.includes("daily"));
  });
});

describe("Relevance Ranking Engine", () => {
  it("strictly enforces price constraints (under ₹400)", () => {
    const parsed = parseSearchQuery("slippers under 400");
    const result = rankProducts(MOCK_PRODUCTS, parsed);
    for (const r of result.results) {
      assert.ok(r.product.price <= 400, `Product ${r.product.name} priced at ${r.product.price} exceeds 400`);
    }
  });

  it("ranks black slippers under ₹400 correctly", () => {
    const parsed = parseSearchQuery("Black slippers under 400");
    const result = rankProducts(MOCK_PRODUCTS, parsed);
    assert.ok(result.results.length > 0);
    assert.equal(result.results[0].product.slug, "stanfield-eva-flip-flop-black");
  });

  it("strictly enforces size constraint (size 9)", () => {
    const parsed = parseSearchQuery("Sandals size 9");
    const result = rankProducts(MOCK_PRODUCTS, parsed);
    for (const r of result.results) {
      assert.ok(r.product.sizes.includes("9"), `Product ${r.product.name} does not have size 9`);
    }
  });

  it("ranks cheapest flip-flops in ascending price order", () => {
    const parsed = parseSearchQuery("Cheapest flip-flops");
    const result = rankProducts(MOCK_PRODUCTS, parsed);
    assert.ok(result.results.length > 0);
    for (let i = 0; i < result.results.length - 1; i++) {
      assert.ok(result.results[i].product.price <= result.results[i + 1].product.price);
    }
  });

  it("handles products with missing optional attributes without error", () => {
    const productWithoutMaterial: Product = {
      ...MOCK_PRODUCTS[0],
      material: undefined,
    };
    const parsed = parseSearchQuery("Comfortable sandals");
    const result = rankProducts([productWithoutMaterial], parsed);
    assert.equal(result.results.length, 1);
  });

  it("returns zero results gracefully when constraints cannot be satisfied", () => {
    const parsed = parseSearchQuery("Sandals under 100");
    const result = rankProducts(MOCK_PRODUCTS, parsed);
    assert.equal(result.results.length, 0);
  });
});
