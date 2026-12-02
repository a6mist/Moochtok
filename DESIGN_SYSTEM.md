# 01 - Design System

Status: foundational v1.0. “thread.” is a provisional specimen name, not final branding.

## Source of truth
- `src/index.css`: shared Tailwind theme tokens and font definitions.
- `src/App.tsx`: interactive specimen page and reusable component definitions.
- Preserve this foundation in future phases. Extend existing tokens and variants rather than introducing competing styles.

## Direction
Premium, restrained, editorial, warm, and social. Clothing photography leads. Neutral surfaces support product color accuracy. Lilac emphasizes selected and secondary actions; ink anchors primary actions.

## Typography and layout
Inter for interface text (400, 500, 600); DM Serif Display for editorial display only. Body 14/24 minimum, labels 12/16 minimum; heading 30/36; display 48/56. Use 4px spacing increments: 4, 8, 12, 16, 24, 32, 48, 64. Mobile 4-column intent with 16px page gutters; tablet 8-column with 24px gutters; desktop 12-column with 40px gutters. Reference-page gutters may be larger for documentation. Prefer flexible stacks and grids; Figma Auto Layout equivalents are horizontal/vertical stacks with fill and hug sizing.

## Component contract
- Button: primary, secondary, outline, ghost; default, hover, focus, disabled.
- Input: default, focus, helper, invalid; email and search examples.
- ProductCard: photography, optional status, save toggle, merchant, name, PHP price.
- MerchantProfile: merchant identity, location, independent verification, membership, follow state.
- MembershipBadge: Standard, Premium, VIP; no implied pricing or tier entitlements.
- VideoCard: media cover, play-state specimen, live indicator, audience count, Product Buy Icon with tagged-product expansion. Static image is not a streaming implementation.
- LiveIndicator: live or upcoming, always with textual state.
- Comment specimen: author, timestamp, body, local session composer.
- Gifts: labeled selection states only, no currency or transaction semantics.
- Navigation: buyer mobile, merchant dashboard, admin dashboard; isolated active-state previews, not full application destinations.

## Accessibility and imagery
44px minimum interactive targets, explicit labels, visible focus, textual status, reduced-motion-aware section navigation. Never rely on color alone. Keep body text contrast at least 4.5:1. Preserve image aspect ratios; avoid cropping away key clothing details. Image errors use an inline garment illustration fallback.

## Scope and continuity
This is an implemented web reference, not a native Figma page or component library. The page is named “01 - Design System” in the preview. No marketplace workflows, authentication, subscriptions, checkout, recognition engine, video delivery, persistence, or payment processing are implemented. Interactions are temporary client state and reset on reload. All brand, merchant, audience and product data are demonstration content. Future AI-recognition features should reuse these primitives; no new feature workflow is established in this phase.
