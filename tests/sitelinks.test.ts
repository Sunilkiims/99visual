import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SITELINKS } from '../lib/sitelinks';
import { siteNavigationSchema } from '../lib/schema';

const EXPECTED = [
  'Website Development',
  'Digital Marketing & SEO',
  '3D Visualization',
  'CAD, GIS & LiDAR',
  'About Us',
  'Insights',
  'Careers',
  'Our Work',
  'Contact Us',
];

test('sitelinks are in the intended order', () => {
  assert.deepEqual(SITELINKS.map((s) => s.label), EXPECTED);
});

test('site navigation schema lists every section with position and absolute URL', () => {
  const nav = siteNavigationSchema(SITELINKS);
  assert.equal(nav.numberOfItems, SITELINKS.length);
  nav.itemListElement.forEach((item, i) => {
    assert.equal(item.position, i + 1);
    assert.equal(item.name, EXPECTED[i]);
    assert.match(item.url, /^https:\/\/www\.99visual\.com\//);
  });
});

// Each page's own <title> must start with its sitelink label (the root
// layout's template appends "| 99 Visual Solutions"), so the title signal
// matches the navigation signal.
const PAGE_FILES: Record<string, string> = {
  '/services/website-development': 'app/services/website-development/page.tsx',
  '/services/digital-marketing-seo': 'app/services/digital-marketing-seo/page.tsx',
  '/services/visualization': 'app/services/visualization/page.tsx',
  '/services/cad-gis-photogrammetry': 'app/services/cad-gis-photogrammetry/page.tsx',
  '/about': 'app/about/page.tsx',
  '/careers': 'app/careers/page.tsx',
  '/work': 'app/work/page.tsx',
  '/contact': 'app/contact/page.tsx',
};

test('page titles match sitelink labels', () => {
  for (const { href, label } of SITELINKS) {
    if (href === '/insights') {
      const src = readFileSync('app/insights/page.tsx', 'utf8');
      assert.ok(src.includes(`const baseTitle = '${label}'`), href);
      continue;
    }
    const src = readFileSync(PAGE_FILES[href], 'utf8');
    // The first `title:` inside `export const metadata` is the page title
    // (later ones are Open Graph / Twitter). Service pages: label first,
    // then keywords. Other pages: label only.
    const meta = src.slice(src.indexOf('export const metadata'));
    const title = meta.match(/title:\s*["']([^"']*)["']/)?.[1] ?? '';
    assert.ok(title.startsWith(label), `${href} title "${title}" should start with "${label}"`);
  }
});

test('footer links use the sitelink labels', () => {
  const footer = readFileSync('app/components/footer.tsx', 'utf8');
  for (const { label, href } of SITELINKS) {
    assert.ok(footer.includes(`label: '${label}',`) && footer.includes(`href: '${href}'`), label);
  }
});
