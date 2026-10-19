# Priya Foot Wear — Design System

> A premium modern footwear storefront built around editorial fashion photography, elegant serif typography, white-and-charcoal surfaces, and simple product discovery.

## 1. Design Principles

- **Premium, not flashy:** use restrained contrast, generous whitespace, and carefully composed product imagery.
- **Product-first:** footwear photography is the primary visual content; interface decoration should stay quiet.
- **Clear hierarchy:** page title → supporting text → filters or product options → primary action.
- **Consistent shopping patterns:** use the same product-card structure, wishlist affordance, spacing, and price treatment throughout.
- **Responsive by default:** preserve browsing clarity on mobile with a compact product grid and concise controls.
- **Honest content:** use only approved product names, prices, discounts, ratings, inventory claims, delivery promises, and brand claims. Do not invent reviews, customer counts, guarantees, or product specifications.

## 2. Brand and Visual Direction

**Brand name:** Priya Foot Wear  
**Style:** Premium refined / premium modern storefront  
**Mood:** Calm, editorial, contemporary, approachable  
**Core palette:** White, warm off-white, charcoal, muted gray  
**Photography:** Lifestyle on-foot shoe photography, supported by neutral studio images where needed  
**Typography:** Elegant editorial serif headings paired with a clean sans-serif interface font  
**Shapes:** Softly rounded product cards and restrained corner radii  
**Avoid:** Neon gradients, cyberpunk styling, excessive glass effects, heavy shadows, overly decorative icons, cluttered banners, and loud discount badges.

## 3. Color Tokens

Use these as initial design tokens; adjust only when validated against the actual product photography and accessibility contrast.

| Token | Value | Use |
|---|---|---|
| `color.canvas` | `#FFFFFF` | Main page background |
| `color.surface` | `#F7F6F3` | Image wells, secondary panels, soft section backgrounds |
| `color.surface-muted` | `#F0EFEC` | Hover states and subtle grouped areas |
| `color.text` | `#202020` | Primary text |
| `color.text-secondary` | `#66645F` | Supporting copy and metadata |
| `color.text-muted` | `#85827C` | Quiet labels, disabled text |
| `color.border` | `#E5E3DE` | Dividers, input and card outlines |
| `color.charcoal` | `#17191A` | Primary buttons and high-emphasis controls |
| `color.charcoal-hover` | `#303233` | Hover state for primary buttons |
| `color.on-charcoal` | `#FFFFFF` | Text/icons on charcoal surfaces |
| `color.success` | `#26734D` | Confirmed in-stock or success states only |
| `color.discount-bg` | `#E5F2E8` | Subtle discount badge background, if discount data is supplied |
| `color.discount-text` | `#245C3A` | Discount badge text |

### Color rules

- Keep most of the interface white or near-white; use charcoal for primary actions and emphasis.
- Do not use color alone to communicate errors, stock status, or selection.
- Discount colors must appear only when a valid discount is supplied by product data.
- Maintain readable contrast for text, icons, borders, and focus indicators.

## 4. Typography

Use a refined serif for editorial moments and a neutral sans-serif for functional UI.

### Font roles

- **Display / page headings:** `Playfair Display`, `Cormorant Garamond`, or an approved equivalent serif.
- **Body / UI:** `Inter`, `Manrope`, or the existing project sans-serif.
- Prefer existing locally available fonts when possible; avoid loading several font families.

### Type scale

| Token | Desktop | Mobile | Usage |
|---|---:|---:|---|
| `type.display` | 56–72 px | 38–46 px | Homepage hero headline |
| `type.h1` | 40–48 px | 30–36 px | Page title |
| `type.h2` | 30–36 px | 25–30 px | Major section headings |
| `type.h3` | 22–26 px | 20–24 px | Product detail title / subsections |
| `type.body-lg` | 18 px | 16–18 px | Hero supporting copy |
| `type.body` | 14–16 px | 14–16 px | Main body and descriptions |
| `type.label` | 12–14 px | 12–13 px | Filters, metadata, controls |
| `type.caption` | 11–12 px | 11–12 px | Secondary metadata only |

### Typography rules

- Use sentence case for most navigation and labels.
- Reserve the serif for headings and selected editorial copy; keep forms, filters, prices, and buttons in sans-serif.
- Keep product names legible and avoid truncation where possible.
- Use tabular numerals for prices when supported.
- Do not use ultra-light text for essential information.

## 5. Layout and Spacing

Use a consistent spacing scale based on 4 px.

| Token | Value |
|---|---:|
| `space.1` | 4 px |
| `space.2` | 8 px |
| `space.3` | 12 px |
| `space.4` | 16 px |
| `space.5` | 20 px |
| `space.6` | 24 px |
| `space.8` | 32 px |
| `space.10` | 40 px |
| `space.12` | 48 px |
| `space.16` | 64 px |
| `space.20` | 80 px |

### Desktop

- Content max width: approximately `1440 px`.
- Main horizontal gutters: `32–48 px`, depending on viewport.
- Section spacing: `56–80 px`.
- Product listing: slim filter sidebar plus a **four-column product grid** at wide desktop widths.
- Use consistent grid gaps of `16–24 px`.
- Keep the header compact so the products remain prominent.

### Tablet

- Use a two- or three-column product grid based on available width.
- Collapse the filter sidebar into a drawer when the content area becomes constrained.
- Avoid squeezing product names, prices, or controls into narrow columns.

### Mobile

- Use a compact **two-column product grid** by default.
- Use page gutters around `16 px` and grid gaps around `10–12 px`.
- Collapse filters into a filter/sort control or bottom sheet.
- Keep touch targets at least `44 × 44 px`.
- Avoid horizontal page overflow and avoid placing essential controls behind fixed navigation.

## 6. Shape, Borders, and Elevation

| Token | Value | Usage |
|---|---|---|
| `radius.sm` | 8 px | Inputs, small badges |
| `radius.md` | 12 px | Buttons, small panels |
| `radius.card` | 16 px | Product cards and image containers |
| `radius.lg` | 20 px | Editorial tiles and larger feature panels |
| `radius.pill` | 999 px | Chips and fully rounded small controls |
| `border.default` | 1 px solid `#E5E3DE` | Inputs, subtle separators |

- Product cards should feel soft and modern without looking inflated.
- Prefer a subtle border or surface contrast over a strong shadow.
- If shadows are needed, keep them low-opacity and short-distance.
- Use consistent corner radii across product imagery and its containing card.

## 7. Iconography

- Use a consistent, production-ready outline icon family such as Lucide.
- Prefer familiar icons for search, account, cart/bag, menu, filter, sort, and wishlist.
- Wishlist uses a heart icon with a clear unselected and selected state.
- Do not use AI-generated decorative icons or mix filled, outlined, and hand-drawn icon styles.
- Icons must have accessible names when interactive; decorative icons should be hidden from assistive technology.

## 8. Navigation and Global Header

### Desktop header

1. Brand wordmark: **Priya Foot Wear**
2. Primary links: Home, Men, Women, Kids, New Arrivals, Offers — only show categories supported by the actual site.
3. Product search
4. Wishlist
5. Account
6. Cart/bag

### Behavior

- Keep the header white with a subtle bottom border if separation is needed.
- Make the wordmark a link to the homepage.
- Use clear hover, focus, active, and disabled states.
- Search should support keyboard use and a visible label or accessible name.
- The wishlist icon should link to the dedicated wishlist page and may show a count when backed by real state.
- The cart icon may show a count only when backed by the actual cart.
- On mobile, use a compact header and prioritize search, wishlist, and cart access without crowding.

## 9. Homepage

### Primary purpose

Help customers discover footwear collections and reach relevant product listings quickly.

### Recommended hierarchy

1. **Header** — brand, categories, search, wishlist, account, cart.
2. **Editorial hero collage** — lifestyle on-foot photography with one primary headline, short supporting copy, and a clear shop action.
3. **Trust / service strip** — display only service statements confirmed by the business.
4. **Shop by category** — Men, Women, Kids, and New Arrivals when those categories exist.
5. **Featured products** — consistent cards with image, product name, price, and wishlist action.
6. **Editorial collection banner** — a secondary visual route into a collection.
7. **Footer** — only real navigation links, contact details, policies, and social links supplied by the business.

### Hero rules

- Use an editorial collage with lifestyle on-foot photos and a restrained neutral treatment.
- Avoid placing important copy over visually busy parts of an image.
- Keep one primary CTA visually dominant.
- Use supplied brand copy verbatim. If copy has not been provided, mark it as placeholder content rather than presenting it as approved copy.
- Do not fabricate promotional claims, delivery promises, or product benefits.

## 10. Product Listing Page

### Desktop layout

- Breadcrumbs above the page heading.
- Slim filter sidebar on the left.
- Main content on the right with page title, result count only when accurate, and sort control.
- Four-column product grid at wide desktop sizes.

### Filter groups

Render only filters supported by actual catalog data, such as:

- Category
- Price range
- Size
- Color
- Brand

### Product card anatomy

1. Product image using a consistent aspect ratio.
2. Wishlist heart button at the top-right of the image.
3. Product name.
4. Current price.
5. Original price and discount only when valid data exists.
6. Rating and review count only when sourced from real review data.
7. Optional color swatches when variants exist.

### Card behavior

- The image and product title open the product detail page.
- The wishlist button toggles saved state without accidentally opening the product.
- Provide a clear keyboard focus ring.
- Keep card heights and text alignment consistent.
- Do not invent product titles, prices, ratings, review counts, brands, or stock status.

### Sorting

Offer only sorting modes that are implemented, for example relevance, price low-to-high, price high-to-low, or newest. Do not display non-functional controls.

## 11. Product Detail Page

### Desktop structure

- Breadcrumbs.
- Product gallery with a large primary image and smaller thumbnails.
- Product information column with title, verified rating data, price, variant choices, size selector, and purchase actions.
- Supporting service information only when confirmed.
- Description, specifications, and reviews sections when those data are available.

### Purchase controls

- Make the primary purchase action visually dominant.
- Keep the wishlist action visible but secondary.
- Require a valid size or variant selection when the product requires it.
- Show a clear selected state for size and color.
- Indicate unavailable options using both visual styling and accessible text.
- Provide clear feedback after adding an item to the cart.
- Do not claim an order was placed unless the checkout flow confirms it.

## 12. Wishlist Page

### Purpose

Give customers one dedicated place to revisit products they have saved.

### Layout

- Page title: **Wishlist**
- Optional saved-item count derived from actual saved items.
- Compact product grid consistent with listing cards.
- Each item includes a product image, name, current price, and selected wishlist state.
- Provide a clear way to remove an item.
- Provide an Add to Cart action only if the product is purchasable and required variants can be selected.
- Include a thoughtful empty state with a link back to shopping.

### State and persistence

- Keep wishlist state consistent across listing, detail, header, and wishlist pages.
- Define whether guest wishlists use local persistence and whether signed-in users sync to an account.
- Handle unavailable or deleted products gracefully.
- Never show a fabricated wishlist count.

## 13. Responsive Navigation

- Desktop: horizontal header and sidebar filters.
- Tablet: compact header and collapsible filters.
- Mobile: compact header, two-column product grid, and easy-to-reach filtering and sorting.
- If bottom navigation is used, limit it to the most important destinations and ensure it does not overlap page content.
- Keep wishlist accessible from the header or mobile navigation.
- Ensure the mobile product-detail layout places the primary action within easy reach without obscuring product information.

## 14. Interaction States

Every interactive component must support:

- Default
- Hover (pointer devices)
- Focus-visible (keyboard)
- Active / pressed
- Selected
- Disabled
- Loading, where an asynchronous operation exists
- Success or error feedback, where relevant

Use restrained transitions of approximately `150–220 ms`. Respect `prefers-reduced-motion`.

### Buttons

- **Primary:** charcoal background, white text.
- **Secondary:** white or soft-neutral surface with charcoal text and a subtle border.
- **Tertiary:** text or icon button for lower-emphasis actions.
- Use action labels that describe the result, such as “Add to Cart” or “Remove from Wishlist”.

### Wishlist heart

- Clearly differentiate unsaved and saved states.
- Provide a tooltip or accessible label such as “Add to wishlist” and “Remove from wishlist”.
- Announce state changes to assistive technology where appropriate.

## 15. Accessibility

- Aim for WCAG 2.2 AA contrast.
- Use semantic headings in a logical order.
- Ensure all actions work with a keyboard.
- Provide visible focus indicators.
- Give product images meaningful alt text; use empty alt text for purely decorative images.
- Associate labels with form fields and filter controls.
- Do not communicate selected size, stock, errors, or wishlist state by color alone.
- Support zoom and text resizing.
- Use reduced-motion preferences and avoid unnecessary animated effects.

## 16. Content and Data Integrity

Treat product and business data as the source of truth.

- Preserve supplied product names, prices, copy, and claims exactly.
- Do not invent testimonials, customer logos, performance metrics, ratings, review counts, delivery promises, discounts, or product specifications.
- If sample data is required for a prototype, label it clearly as sample data.
- If a field is unknown, omit it or show an explicit placeholder.
- Format currency according to the actual store configuration; use INR only if that is the store's confirmed currency.
- Make availability, price, variant, wishlist, and cart state data-driven.

## 17. Suggested Component Inventory

- `SiteHeader`
- `PrimaryNavigation`
- `SearchField`
- `Breadcrumbs`
- `EditorialHero`
- `CategoryTile`
- `ProductCard`
- `ProductGrid`
- `WishlistButton`
- `FilterSidebar`
- `FilterDrawer`
- `SortSelect`
- `PriceDisplay`
- `ColorSwatches`
- `SizeSelector`
- `ProductGallery`
- `ProductDetails`
- `WishlistPage`
- `EmptyState`
- `Toast` / inline feedback
- `SiteFooter`

Keep components reusable and data-driven. Avoid duplicating product-card markup across homepage, listing, and wishlist pages.

## 18. Implementation Guidance

- Use the project's existing framework, routing, design tokens, and component conventions rather than introducing unnecessary dependencies.
- Store colors, spacing, typography, radii, and elevation in shared tokens or CSS variables.
- Use responsive CSS grid for product listings.
- Keep product, variant, wishlist, and cart state separate from presentational components.
- Add loading, empty, error, and unavailable states.
- Optimize product imagery with appropriate sizes, aspect ratios, lazy loading below the fold, and responsive image sources.
- Verify layouts at mobile, tablet, laptop, and wide desktop breakpoints.
- Test wishlist add/remove behavior, persistence, keyboard navigation, filters, sorting, and variant selection.
- Avoid layout shifts by reserving image dimensions and keeping product-card structure stable.

## 19. Design Acceptance Checklist

- [ ] White-and-charcoal palette with restrained neutral surfaces.
- [ ] Editorial serif headings paired with readable sans-serif UI text.
- [ ] Homepage hero uses a lifestyle editorial collage.
- [ ] Product cards use soft rounded corners and consistent image proportions.
- [ ] Desktop listing supports a slim sidebar and four-column grid at wide widths.
- [ ] Mobile listing uses a compact two-column grid.
- [ ] Wishlist has a dedicated page and consistent saved state.
- [ ] Product information and purchase actions have clear hierarchy.
- [ ] Filters, sorting, buttons, and wishlist controls work as labeled.
- [ ] No invented claims, prices, ratings, testimonials, or business details.
- [ ] Accessible focus, contrast, labels, and touch targets.
- [ ] Responsive layouts avoid clipping, overflow, and hidden controls.
