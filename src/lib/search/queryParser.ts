import { ParsedSearchQuery } from "./types";
import { SortOption } from "@/types/product";

// Known Brand List
export const KNOWN_BRANDS = [
  "Walkaroo",
  "Airgold",
  "PCW",
  "Catwog",
  "Cattica",
  "Leefox",
  "Aerowalk",
  "Winger",
  "Ajantha",
  "Stanfield",
  "VKC",
  "Lee Cooper",
  "Amico",
  "Ford",
  "Mast & Harbour",
  "CODE",
];

// Color mapping with normalizations
export const COLOR_SYNONYMS: Record<string, string> = {
  black: "Black",
  dark: "Black",
  brown: "Brown",
  tan: "Tan",
  blue: "Blue",
  navy: "Navy",
  "navy blue": "Navy",
  navyblue: "Navy",
  white: "White",
  olive: "Olive",
  green: "Green",
  chocolate: "Chocolate",
  "chocolate brown": "Chocolate",
  darkbrown: "Brown",
  "dark brown": "Brown",
  gray: "Gray",
  grey: "Gray",
  red: "Red",
};

// Category Synonyms
export const CATEGORY_SYNONYMS: Record<string, string> = {
  // Slippers
  slipper: "Slippers",
  slippers: "Slippers",
  chappal: "Slippers",
  chappals: "Slippers",
  chappel: "Slippers",
  chappels: "Slippers",
  slide: "Slippers",
  slides: "Slippers",
  "flip flop": "Slippers",
  "flip flops": "Slippers",
  "flip-flop": "Slippers",
  "flip-flops": "Slippers",
  flipflop: "Slippers",
  flipflops: "Slippers",
  flips: "Slippers",
  thong: "Slippers",
  thongs: "Slippers",
  hawai: "Slippers",

  // Sandals
  sandal: "Sandals",
  sandals: "Sandals",
  sandle: "Sandals",
  sandles: "Sandals",
  roman: "Sandals",
  fisherman: "Sandals",
  "toe loop": "Sandals",
  "toe-loop": "Sandals",
  "toe ring": "Sandals",
  "toe-ring": "Sandals",

  // Casual
  casual: "Casual",
  "casual shoes": "Casual",
  casuals: "Casual",
  sneaker: "Casual",
  sneakers: "Casual",
  loafer: "Casual",
  loafers: "Casual",
  canvas: "Casual",

  // Formal
  formal: "Formal",
  formals: "Formal",
  "formal shoes": "Formal",
  "dress shoes": "Formal",
  oxford: "Formal",
  oxfords: "Formal",
  derby: "Formal",

  // Sports
  sports: "Sports",
  sport: "Sports",
  running: "Sports",
  "running shoes": "Sports",
  trainer: "Sports",
  trainers: "Sports",
  gym: "Sports",

  // Belts
  belt: "Belts",
  belts: "Belts",
  "leather belt": "Belts",
  "leather belts": "Belts",
};

// Intent and use-case patterns
export const USE_CASE_PATTERNS: Record<string, RegExp> = {
  daily: /\b(daily|daily use|daily wear|everyday|routine|casual wear|home|regular)\b/i,
  walking: /\b(walking|walk|walks|step|long walk|comfortable walk)\b/i,
  office: /\b(office|work|formal occasion|meeting|executive|corporate|job)\b/i,
  formal: /\b(formal|formals|dress wear|formal wear|formal occasion)\b/i,
  rainy: /\b(rainy|rain|monsoon|water|waterproof|water friendly|water-friendly|eva|washable|wet)\b/i,
  comfort: /\b(comfort|comfortable|soft|cushion|cushioned|cushiony|ortho|orthopedic|footbed|padded|relax|relaxation)\b/i,
  lightweight: /\b(lightweight|light weight|light|feather|airy)\b/i,
  leather: /\b(leather|pure leather|genuine leather|synthetic leather|buckle)\b/i,
  ethnic: /\b(ethnic|traditional|kurta|wedding|festival|festive)\b/i,
};

// Helper to clean and normalize raw query text
export function normalizeQuery(query: string): string {
  return query
    .toLowerCase()
    .replace(/[₹\u20B9]/g, " ")
    .replace(/\b(rs\.?|rupees|inr|bucks)\b/gi, " ")
    .replace(/[^\w\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Parses a natural language search query into structured search intent.
 * Optionally accepts a previous query intent to support conversational refinements.
 */
export function parseSearchQuery(
  rawQuery: string,
  previousIntent?: ParsedSearchQuery | null
): ParsedSearchQuery {
  const normalized = normalizeQuery(rawQuery);
  const trimmedLower = rawQuery.trim().toLowerCase();

  // 1. Detect if this is a conversational refinement
  const isRefinement = Boolean(
    previousIntent &&
    (
      /^only\b/i.test(trimmedLower) ||
      /\bonly\b/i.test(trimmedLower) ||
      /^show\b/i.test(trimmedLower) ||
      /\binstead\b/i.test(trimmedLower) ||
      /^in size\b/i.test(trimmedLower) ||
      /^size\s*\d+\b/i.test(trimmedLower) ||
      /^\d+$/i.test(trimmedLower) ||
      /\bcheaper\b/i.test(trimmedLower) ||
      /\bsimilar\b/i.test(trimmedLower)
    )
  );

  let category: string | undefined = isRefinement ? previousIntent?.category : undefined;
  let minPrice: number | undefined = isRefinement ? previousIntent?.minPrice : undefined;
  let maxPrice: number | undefined = isRefinement ? previousIntent?.maxPrice : undefined;
  let color: string | undefined = isRefinement ? previousIntent?.color : undefined;
  let size: string | undefined = isRefinement ? previousIntent?.size : undefined;
  let brand: string | undefined = isRefinement ? previousIntent?.brand : undefined;
  let sortBy: SortOption | undefined = isRefinement ? previousIntent?.sortBy : undefined;
  const useCases: string[] = isRefinement ? [...(previousIntent?.useCases || [])] : [];
  let refinementType: ParsedSearchQuery["refinementType"] = undefined;

  let queryText = ` ${normalized} `;

  // 2. Price Constraints Extraction
  // A. "between X and Y" or "from X to Y" or "X - Y" or "X to Y"
  const betweenMatch = queryText.match(/(?:between|from)?\s*(\d+)\s*(?:and|to|-)\s*(\d+)/i);
  if (betweenMatch) {
    const val1 = parseInt(betweenMatch[1], 10);
    const val2 = parseInt(betweenMatch[2], 10);
    minPrice = Math.min(val1, val2);
    maxPrice = Math.max(val1, val2);
    queryText = queryText.replace(betweenMatch[0], " ");
    refinementType = "price";
  } else {
    // B. "under / below / less than / upto / max / <= X"
    const underMatch = queryText.match(/\b(?:under|below|less than|upto|max|within|inside|cheaper than)\s*(\d+)\b/i);
    if (underMatch) {
      maxPrice = parseInt(underMatch[1], 10);
      queryText = queryText.replace(underMatch[0], " ");
      refinementType = "price";
    }

    // C. "above / over / more than / starting from / min / >= X"
    const aboveMatch = queryText.match(/\b(?:above|over|more than|starting from|greater than|at least|min)\s*(\d+)\b/i);
    if (aboveMatch) {
      minPrice = parseInt(aboveMatch[1], 10);
      queryText = queryText.replace(aboveMatch[0], " ");
      refinementType = "price";
    }
  }

  // D. Relative price / sorting intent: "cheapest", "cheaper", "affordable", "low price", "budget"
  if (/\b(cheapest|lowest price|least expensive|best budget)\b/i.test(queryText)) {
    sortBy = "price-asc";
    refinementType = "price";
  } else if (/\b(cheaper|cheaper options|cheaper ones|show cheaper|more affordable)\b/i.test(queryText)) {
    sortBy = "price-asc";
    refinementType = "price";
    if (previousIntent?.maxPrice) {
      maxPrice = Math.max(300, Math.round(previousIntent.maxPrice * 0.8));
    }
  } else if (/\b(expensive|costly|premium|high end|luxury)\b/i.test(queryText)) {
    sortBy = "price-desc";
    refinementType = "price";
  }

  // 3. Size Extraction
  // Examples: "size 9", "size: 9", "no 9", "number 8", "uk 9", "ind 9", "size-9"
  const sizeMatch = queryText.match(/\b(?:size|no\.?|number|uk|ind)?\s*[:=-]?\s*\b([6-9]|1[0-2]|3[2-9]|4[0-4])\b(?:\s*(?:size|no|number))?/i);
  // Distinguish size numbers from price numbers: only if word 'size'/'no' preceded, or query is short/refinement
  const explicitSizeMatch = queryText.match(/\b(?:size|no\.?|number|uk|ind)\s*[:=-]?\s*([6-9]|1[0-2]|3[2-9]|4[0-4])\b/i);
  if (explicitSizeMatch) {
    size = explicitSizeMatch[1];
    queryText = queryText.replace(explicitSizeMatch[0], " ");
    refinementType = "size";
  } else if (isRefinement && /^\s*([6-9]|1[0-2]|3[2-9]|4[0-4])\s*$/i.test(trimmedLower)) {
    size = trimmedLower.trim();
    refinementType = "size";
  }

  // 4. Color Extraction
  // Check multi-word colors first (navy blue, chocolate brown, dark brown)
  for (const [colorKey, colorVal] of Object.entries(COLOR_SYNONYMS)) {
    const colorRegex = new RegExp(`\\b${colorKey}\\b`, "i");
    if (colorRegex.test(queryText)) {
      color = colorVal;
      queryText = queryText.replace(colorRegex, " ");
      refinementType = "color";
      break;
    }
  }

  // 5. Brand Extraction
  for (const knownBrand of KNOWN_BRANDS) {
    const brandRegex = new RegExp(`\\b${knownBrand}\\b`, "i");
    if (brandRegex.test(queryText)) {
      brand = knownBrand;
      queryText = queryText.replace(brandRegex, " ");
      break;
    }
  }

  // 6. Use Cases & Attributes Extraction
  for (const [useCaseKey, pattern] of Object.entries(USE_CASE_PATTERNS)) {
    if (pattern.test(queryText)) {
      if (!useCases.includes(useCaseKey)) {
        useCases.push(useCaseKey);
      }
    }
  }

  // 7. Category Extraction (via Synonyms)
  // Check longer category phrases first (e.g. "flip flops", "casual shoes")
  const sortedSynonyms = Object.entries(CATEGORY_SYNONYMS).sort((a, b) => b[0].length - a[0].length);
  for (const [synonym, mappedCat] of sortedSynonyms) {
    const synRegex = new RegExp(`\\b${synonym}\\b`, "i");
    if (synRegex.test(queryText)) {
      category = mappedCat;
      queryText = queryText.replace(synRegex, " ");
      refinementType = "category";
      break;
    }
  }

  // 8. Clean up remaining keywords
  // Remove filler conversational words
  const stopWords = new Set([
    "for", "in", "with", "a", "an", "the", "me", "show", "give", "find",
    "looking", "want", "need", "like", "to", "buy", "purchase", "pair",
    "pairs", "of", "some", "only", "ones", "one", "options", "item",
    "items", "instead", "footwear", "shoes", "shoe", "collection", "men", "mens", "man"
  ]);

  const rawTokens = queryText
    .split(/\s+/)
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 1 && !stopWords.has(t) && !/^\d+$/.test(t));

  const keywords = Array.from(new Set(rawTokens));

  return {
    rawQuery,
    normalizedQuery: normalized,
    category,
    minPrice,
    maxPrice,
    color,
    size,
    brand,
    useCases,
    keywords,
    sortBy,
    isRefinement,
    refinementType,
  };
}
