# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Diners in Da Nang choosing a Japanese restaurant for a meal, gathering, reservation, pickup, or delivery.
- Mobile visitors who need to understand the restaurant, see the menu, and take action quickly.
- International guests who use the existing multilingual interface.

## Product Purpose

JAPA presents the restaurant, its Japanese dining point of view, menu, and ordering/reservation paths. Success means visitors quickly understand what JAPA offers, trust the quality, and continue to the appropriate action without losing access to the existing cart and account workflows.

## Positioning

JAPA combines Japanese culinary culture with a contemporary restaurant experience in central Da Nang, supported by a real printed menu, current database pricing, and direct ordering flows.

## Operating Context

- Visitors commonly arrive on mobile, often while comparing restaurants or deciding where to eat.
- The homepage persuades and establishes trust; Menu and About are separate destination screens.
- The menu database remains the source of truth for dishes, prices, variants, and cart actions.

## Capabilities and Constraints

- Preserve multilingual navigation, authentication, cart, order lookup, table ordering, reservation/contact, and database-backed menu behavior.
- Homepage, About, and Menu must remain responsive and usable on desktop and mobile.
- SaigonWok is a separate production project and must never be modified by JAPA work.
- Local work is tested before deployment; deployment occurs only on explicit request.

## Brand Commitments

- Preserve the JAPA name, Japanese restaurant identity, existing real restaurant/menu imagery, and primary red `#c83228`.
- The requested redesign uses a disciplined near-black, red, and white visual language comparable in confidence to YEN Yakiniku without copying its composition or branding.
- Red remains an accent and action color; it does not flood food imagery or every text element.

## Evidence on Hand

- Printed JAPA menu PDF: `/Users/mac/BanHang/Bản sao của [New] Menu JAPA.pdf`.
- Existing menu cover and restaurant photography in `frontend/public`.
- Live database menu with current categories, dishes, prices, and images.
- Existing store address, hotline, opening hours, ordering, account, and cart integrations.
- No approved testimonials, awards, sourcing claims, or quantitative performance claims should be invented.

## Product Principles

1. Establish appetite and trust in the first viewport.
2. Keep practical actions—menu, reservation/contact, and ordering—obvious and fast.
3. Use real restaurant and food evidence instead of generic Japanese decoration.
4. Preserve ordering correctness while allowing the marketing surface to be completely redesigned.
5. Make mobile a first-class restaurant decision experience, not a compressed desktop page.

## Accessibility & Inclusion

Target keyboard-accessible controls, meaningful semantics, reduced-motion support, readable mobile gutters, 44px touch targets, and WCAG AA text contrast.
