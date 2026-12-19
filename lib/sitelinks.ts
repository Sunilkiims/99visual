// ─────────────────────────────────────────────────────────────────────────────
// PRIMARY SITE SECTIONS — single source of truth for Google sitelinks.
//
// Google chooses sitelinks itself (there is no tag that sets them), but it
// builds them from consistent signals: the page <title>, the anchor text of
// sitewide navigation links, the order those links appear in the server
// HTML, and the home page's structured data. Every one of those signals is
// driven from this list so they all say the same thing:
//
//   - each page's <title> starts with `label` (see the page's metadata)
//   - the header and footer use `label` as link text, in this order
//   - the home page emits a SiteNavigationElement ItemList in this order
//
// Keep labels short (Google trims long sitelink titles) and keep the order
// here as the order you want them shown.
// ─────────────────────────────────────────────────────────────────────────────
export const SITELINKS = [
  { label: 'Website Development',     href: '/services/website-development'    },
  { label: 'Digital Marketing & SEO', href: '/services/digital-marketing-seo'  },
  { label: '3D Visualization',        href: '/services/visualization'          },
  { label: 'CAD, GIS & LiDAR',        href: '/services/cad-gis-photogrammetry' },
  { label: 'About Us',                href: '/about'                           },
  { label: 'Insights',                href: '/insights'                        },
  { label: 'Careers',                 href: '/careers'                         },
  { label: 'Our Work',                href: '/work'                            },
  { label: 'Contact Us',              href: '/contact'                         },
] as const;

export type SitelinkHref = (typeof SITELINKS)[number]['href'];

/** The label for a primary section, e.g. sitelinkLabel('/about') → 'About Us'. */
export function sitelinkLabel(href: SitelinkHref): string {
  return SITELINKS.find((s) => s.href === href)!.label;
}
