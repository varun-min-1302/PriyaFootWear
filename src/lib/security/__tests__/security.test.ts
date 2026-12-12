import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  verifyAdminSession,
  UnauthorizedError,
  ForbiddenError,
} from "../adminAuth";
import {
  handleCreateProduct,
  handleUpdateProduct,
  handleDeleteProduct,
  handleToggleFeatured,
  handleToggleNewArrival,
  handleUploadImage,
  handleChangePassword,
} from "../adminHandlers";
import {
  createProductSchema,
  updateProductSchema,
} from "../productValidation";
import {
  validateImageUpload,
  MAX_IMAGE_UPLOAD_BYTES,
} from "../uploadValidation";
import {
  sanitizeAuthRedirectPath,
  DEFAULT_AUTH_REDIRECT_PATH,
} from "../redirectValidation";
import {
  PUBLIC_PRODUCT_COLUMNS,
  formatPublicProduct,
} from "../publicQueries";
import { checkRateLimit, resetRateLimitsForTests } from "../rateLimiter";

const VALID_PRODUCT_ID = "11111111-1111-4111-8111-111111111111";
const VALID_ADMIN_ID = "22222222-2222-4222-8222-222222222222";
const NON_ADMIN_ID = "33333333-3333-4333-8333-333333333333";

// Minimal valid raster image headers
const VALID_PNG_BUFFER = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);
const VALID_JPEG_BUFFER = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
]);
const VALID_WEBP_BUFFER = Buffer.concat([
  Buffer.from("RIFF", "ascii"),
  Buffer.from([0x24, 0x00, 0x00, 0x00]),
  Buffer.from("WEBP", "ascii"),
]);
const VALID_AVIF_BUFFER = Buffer.concat([
  Buffer.from([0x00, 0x00, 0x00, 0x18]),
  Buffer.from("ftypavif", "ascii"),
]);

interface MockOptions {
  userId: string | null;
  email?: string;
  isAdmin: boolean;
  trackMutations?: string[];
}

function createMockSupabase(opts: MockOptions): SupabaseClient {
  const track = opts.trackMutations;

  const mock = {
    auth: {
      getUser: async () => {
        if (!opts.userId) {
          return { data: { user: null }, error: new Error("No session") };
        }
        return {
          data: { user: { id: opts.userId, email: opts.email || "user@example.com" } },
          error: null,
        };
      },
      updateUser: async () => {
        track?.push("auth.updateUser");
        return { error: null };
      },
    },
    from: (table: string) => {
      if (table === "admins") {
        return {
          select: () => ({
            eq: (_col: string, val: string) => ({
              maybeSingle: async () => {
                if (opts.isAdmin && val === opts.userId) {
                  return { data: { id: val }, error: null };
                }
                return { data: null, error: null };
              },
            }),
          }),
        };
      }

      if (table === "products") {
        return {
          insert: async (rows: unknown[]) => {
            track?.push(`products.insert:${JSON.stringify(rows)}`);
            return { error: null };
          },
          update: (payload: unknown) => ({
            eq: (_col: string, id: string) => {
              track?.push(`products.update:${id}:${JSON.stringify(payload)}`);
              return {
                select: async () => ({ data: [{ id }], error: null }),
                then: (resolve: (val: { error: null }) => void) =>
                  resolve({ error: null }),
              };
            },
          }),
          delete: () => ({
            eq: async (_col: string, id: string) => {
              track?.push(`products.delete:${id}`);
              return { error: null };
            },
          }),
        };
      }

      throw new Error(`Unexpected table: ${table}`);
    },
    storage: {
      from: (bucket: string) => ({
        upload: async (path: string) => {
          track?.push(`storage.upload:${bucket}:${path}`);
          return { error: null };
        },
        getPublicUrl: (path: string) => ({
          data: {
            publicUrl: `https://example.supabase.co/storage/v1/object/public/${bucket}/${path}`,
          },
        }),
      }),
    },
  };

  return mock as unknown as SupabaseClient;
}

const VALID_PRODUCT_PAYLOAD = {
  name: "Walkaroo Comfort Sandal",
  slug: "walkaroo-comfort-sandal-ab12",
  description: "Comfortable men's daily wear sandal.",
  price: 599,
  category: "Sandals" as const,
  sizes: ["7", "8", "9"],
  colors: ["Black"],
  images: ["https://cdn.example.com/sandal.webp"],
  material: "PU Sole",
  featured: false,
  newArrival: true,
  status: "published" as const,
};

describe("SEC-01 & SEC-05: Admin Authentication and Authorization", () => {
  it("rejects unauthenticated users from verifyAdminSession and all admin mutations", async () => {
    const mutations: string[] = [];
    const anonClient = createMockSupabase({
      userId: null,
      isAdmin: false,
      trackMutations: mutations,
    });

    await assert.rejects(() => verifyAdminSession(anonClient), UnauthorizedError);
    await assert.rejects(
      () => handleCreateProduct(anonClient, VALID_PRODUCT_PAYLOAD, () => {}),
      UnauthorizedError
    );
    await assert.rejects(
      () => handleUpdateProduct(anonClient, VALID_PRODUCT_ID, { price: 499 }, () => {}),
      UnauthorizedError
    );
    await assert.rejects(
      () => handleDeleteProduct(anonClient, VALID_PRODUCT_ID, () => {}),
      UnauthorizedError
    );
    await assert.rejects(
      () => handleToggleFeatured(anonClient, VALID_PRODUCT_ID, false, () => {}),
      UnauthorizedError
    );
    await assert.rejects(
      () => handleToggleNewArrival(anonClient, VALID_PRODUCT_ID, false, () => {}),
      UnauthorizedError
    );
    await assert.rejects(
      () =>
        handleUploadImage(anonClient, {
          type: "image/png",
          arrayBuffer: async () => VALID_PNG_BUFFER.buffer.slice(0),
        }),
      UnauthorizedError
    );
    await assert.rejects(
      () =>
        handleChangePassword(anonClient, async () => true, {
          currentPassword: "oldpassword123",
          newPassword: "newpassword123",
          confirmPassword: "newpassword123",
        }),
      UnauthorizedError
    );

    assert.equal(mutations.length, 0, "No DB/storage mutations may run for unauthenticated users");
  });

  it("rejects authenticated non-admin users from verifyAdminSession and all admin mutations", async () => {
    const mutations: string[] = [];
    const nonAdminClient = createMockSupabase({
      userId: NON_ADMIN_ID,
      email: "customer@example.com",
      isAdmin: false,
      trackMutations: mutations,
    });

    await assert.rejects(() => verifyAdminSession(nonAdminClient), ForbiddenError);
    await assert.rejects(
      () => handleCreateProduct(nonAdminClient, VALID_PRODUCT_PAYLOAD, () => {}),
      ForbiddenError
    );
    await assert.rejects(
      () => handleUpdateProduct(nonAdminClient, VALID_PRODUCT_ID, { price: 499 }, () => {}),
      ForbiddenError
    );
    await assert.rejects(
      () => handleDeleteProduct(nonAdminClient, VALID_PRODUCT_ID, () => {}),
      ForbiddenError
    );
    await assert.rejects(
      () => handleToggleFeatured(nonAdminClient, VALID_PRODUCT_ID, false, () => {}),
      ForbiddenError
    );
    await assert.rejects(
      () => handleToggleNewArrival(nonAdminClient, VALID_PRODUCT_ID, false, () => {}),
      ForbiddenError
    );
    await assert.rejects(
      () =>
        handleUploadImage(nonAdminClient, {
          type: "image/png",
          arrayBuffer: async () => VALID_PNG_BUFFER.buffer.slice(0),
        }),
      ForbiddenError
    );

    assert.equal(mutations.length, 0, "No DB/storage mutations may run for non-admin users");
  });

  it("allows verified admins to perform authorized product CRUD and password operations", async () => {
    const mutations: string[] = [];
    const revalidated: string[] = [];
    const adminClient = createMockSupabase({
      userId: VALID_ADMIN_ID,
      email: "admin@priyafootwear.example",
      isAdmin: true,
      trackMutations: mutations,
    });

    const ctx = await verifyAdminSession(adminClient);
    assert.equal(ctx.adminId, VALID_ADMIN_ID);

    const createRes = await handleCreateProduct(
      adminClient,
      VALID_PRODUCT_PAYLOAD,
      (p) => revalidated.push(p)
    );
    assert.equal(createRes.success, true);

    const updateRes = await handleUpdateProduct(
      adminClient,
      VALID_PRODUCT_ID,
      { price: 549, status: "draft" },
      (p) => revalidated.push(p)
    );
    assert.equal(updateRes.success, true);

    const toggleRes = await handleToggleFeatured(
      adminClient,
      VALID_PRODUCT_ID,
      false,
      () => {}
    );
    assert.equal(toggleRes.success, true);

    const deleteRes = await handleDeleteProduct(
      adminClient,
      VALID_PRODUCT_ID,
      () => {}
    );
    assert.equal(deleteRes.success, true);

    const pwdRes = await handleChangePassword(
      adminClient,
      async () => true,
      {
        currentPassword: "oldpassword123",
        newPassword: "newpassword456",
        confirmPassword: "newpassword456",
      }
    );
    assert.equal(pwdRes.success, true);
    assert.ok(revalidated.includes("/products"));
    assert.equal(mutations.length, 5);
  });
});

describe("SEC-03: Image Upload Validation", () => {
  it("rejects SVG, HTML, spoofed extensions, mismatched MIME, empty, and oversized files", () => {
    const svgBuffer = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    assert.throws(() => validateImageUpload("image/svg+xml", svgBuffer));
    assert.throws(() => validateImageUpload("image/png", svgBuffer));

    const htmlBuffer = Buffer.from("<!doctype html><script>alert(1)</script>");
    assert.throws(() => validateImageUpload("text/html", htmlBuffer));
    assert.throws(() => validateImageUpload("image/jpeg", htmlBuffer));

    // Spoofed MIME (PNG bytes declared as JPEG)
    assert.throws(() => validateImageUpload("image/jpeg", VALID_PNG_BUFFER));

    // Empty file
    assert.throws(() => validateImageUpload("image/png", Buffer.alloc(0)));

    // Oversized file (> 5 MB)
    const oversized = Buffer.concat([
      VALID_PNG_BUFFER,
      Buffer.alloc(MAX_IMAGE_UPLOAD_BYTES + 1),
    ]);
    assert.throws(() => validateImageUpload("image/png", oversized));
  });

  it("accepts valid JPEG, PNG, WebP, and AVIF images and generates server-only paths", async () => {
    const png = validateImageUpload("image/png", VALID_PNG_BUFFER);
    const jpg = validateImageUpload("image/jpeg", VALID_JPEG_BUFFER);
    const webp = validateImageUpload("image/webp", VALID_WEBP_BUFFER);
    const avif = validateImageUpload("image/avif", VALID_AVIF_BUFFER);

    assert.match(png.storagePath, /^public\/\d+-[0-9a-f-]+\.png$/);
    assert.match(jpg.storagePath, /^public\/\d+-[0-9a-f-]+\.jpg$/);
    assert.match(webp.storagePath, /^public\/\d+-[0-9a-f-]+\.webp$/);
    assert.match(avif.storagePath, /^public\/\d+-[0-9a-f-]+\.avif$/);

    const adminClient = createMockSupabase({
      userId: VALID_ADMIN_ID,
      isAdmin: true,
    });
    const res = await handleUploadImage(adminClient, {
      type: "image/webp",
      arrayBuffer: async () =>
        VALID_WEBP_BUFFER.buffer.slice(
          VALID_WEBP_BUFFER.byteOffset,
          VALID_WEBP_BUFFER.byteOffset + VALID_WEBP_BUFFER.byteLength
        ),
    });
    assert.match(res.publicUrl, /\/storage\/v1\/object\/public\/product-images\/public\/.*\.webp$/);
  });
});

describe("SEC-04: Auth Callback Open Redirect Protection", () => {
  it("allows only strict allowlisted internal admin paths", () => {
    assert.equal(sanitizeAuthRedirectPath("/admin"), "/admin");
    assert.equal(sanitizeAuthRedirectPath("/admin/reset-password"), "/admin/reset-password");
    assert.equal(sanitizeAuthRedirectPath(null), DEFAULT_AUTH_REDIRECT_PATH);
    assert.equal(sanitizeAuthRedirectPath(""), DEFAULT_AUTH_REDIRECT_PATH);
  });

  it("rejects external URLs, protocol-relative URLs, backslashes, encoded bypasses, and unexpected routes", () => {
    const malicious = [
      "https://evil.com",
      "http://evil.com/admin",
      "//evil.com",
      "///evil.com",
      "/\\evil.com",
      "%2f%2fevil.com",
      "/admin%5cevil.com",
      "/admin/reset-password?next=https://evil.com",
      "/products",
      "javascript:alert(1)",
    ];

    for (const candidate of malicious) {
      assert.equal(
        sanitizeAuthRedirectPath(candidate),
        DEFAULT_AUTH_REDIRECT_PATH,
        `Failed to block unsafe redirect candidate: ${candidate}`
      );
    }
  });
});

describe("SEC-06: Product Payload Validation & Mass Assignment Prevention", () => {
  it("rejects negative prices, malicious URLs, invalid categories, and empty updates", () => {
    assert.equal(
      createProductSchema.safeParse({ ...VALID_PRODUCT_PAYLOAD, price: -100 }).success,
      false
    );
    assert.equal(
      createProductSchema.safeParse({
        ...VALID_PRODUCT_PAYLOAD,
        images: ["javascript:alert(1)"],
      }).success,
      false
    );
    assert.equal(
      createProductSchema.safeParse({
        ...VALID_PRODUCT_PAYLOAD,
        images: ["http://insecure.example.com/shoe.jpg"],
      }).success,
      false
    );
    assert.equal(
      createProductSchema.safeParse({
        ...VALID_PRODUCT_PAYLOAD,
        category: "InvalidCategory",
      }).success,
      false
    );
    assert.equal(updateProductSchema.safeParse({}).success, false);
  });

  it("rejects protected analytics and identity fields in create and update schemas", () => {
    const protectedFields = ["id", "view_count", "share_count", "enquiry_count", "created_at"];

    for (const field of protectedFields) {
      const createAttempt = { ...VALID_PRODUCT_PAYLOAD, [field]: 9999 };
      const updateAttempt = { price: 599, [field]: 9999 };

      assert.equal(
        createProductSchema.safeParse(createAttempt).success,
        false,
        `createProductSchema must reject protected field ${field}`
      );
      assert.equal(
        updateProductSchema.safeParse(updateAttempt).success,
        false,
        `updateProductSchema must reject protected field ${field}`
      );
    }
  });
});

describe("SEC-07 & SEC-10: Public Column Allowlisting & Rate Limiter", () => {
  it("excludes internal analytics counters from public product column list and formatted output", () => {
    assert.equal(PUBLIC_PRODUCT_COLUMNS.includes("view_count"), false);
    assert.equal(PUBLIC_PRODUCT_COLUMNS.includes("share_count"), false);
    assert.equal(PUBLIC_PRODUCT_COLUMNS.includes("enquiry_count"), false);

    const formatted = formatPublicProduct({
      id: VALID_PRODUCT_ID,
      name: "Sandals",
      slug: "sandals",
      description: "Daily sandals",
      price: 399,
      category: "Sandals",
      sizes: ["8", "9"],
      colors: ["Black"],
      images: ["/images/products/pcw-379-pcw-1.png"],
      featured: true,
      newArrival: false,
      status: "published",
      created_at: "2026-05-01T00:00:00.000Z",
    });

    assert.equal(formatted.view_count, undefined);
    assert.equal(formatted.share_count, undefined);
    assert.equal(formatted.enquiry_count, undefined);
  });

  it("enforces fixed-window throttling in checkRateLimit", () => {
    resetRateLimitsForTests();
    assert.equal(checkRateLimit("test:key", 2, 10_000), true);
    assert.equal(checkRateLimit("test:key", 2, 10_000), true);
    assert.equal(checkRateLimit("test:key", 2, 10_000), false);
  });
});
