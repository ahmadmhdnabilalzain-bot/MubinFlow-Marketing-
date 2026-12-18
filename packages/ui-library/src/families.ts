// The eight galleries the floor judge sees (w-ui-floor): the 48
// components grouped as the reference libraries group theirs. Every
// component is in exactly one (a test holds it).
export const MARKETING_UI_FAMILIES: Readonly<Record<string,
  readonly string[]>> = {
  "actions-inputs": ["cta-banner", "cta-split", "sticky-cta",
    "contact-form", "newsletter-form", "quote-form", "whatsapp-card"],
  "navigation": ["navbar", "breadcrumbs", "tabs", "announcement-bar",
    "language-switch", "pagination", "footer-columns", "footer-minimal",
    "dropdown-menu", "search-field", "command-palette"],
  "cards-lists": ["service-cards", "team-cards", "blog-cards",
    "product-cards", "case-study-cards", "location-cards",
    "feature-grid", "feature-bento", "feature-alternating",
    "feature-checklist"],
  "proof": ["testimonial-grid", "testimonial-quote",
    "testimonial-carousel", "logo-wall", "logo-marquee", "trust-badges"],
  "overlays": ["modal", "accordion", "faq", "cookie-notice"],
  "data-display": ["stats-counter", "progress-bars", "countdown",
    "timeline", "process-steps", "gallery-grid", "before-after"],
  "pricing": ["pricing-tiers", "pricing-table", "package-builder"],
  "hero": ["hero-centred", "hero-split", "hero-lead"],
};
