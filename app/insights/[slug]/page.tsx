import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { ChevronRight } from 'lucide-react'
import Header from '@/app/components/header'
import Footer from '@/app/components/footer'
import PostViewer from '@/app/components/PostViewer'
import Reveal from '@/app/components/insights/Reveal'
import TableOfContents from '@/app/components/insights/TableOfContents'
import { getCategoryIcon, getRelatedService } from '@/app/components/insights/categoryIcon'
import { extractHeadings } from '@/app/components/insights/extractHeadings'
import { stripForeignImages } from '@/app/components/insights/stripForeignImages'
import { sanitizeArticleHtml } from '@/lib/sanitize-html'
import { BASE, buildGraph, orgSchema, websiteSchema, breadcrumbFromItems, jsonLdString, authorSchema } from '@/lib/schema'
import { insightUrl, metaDescription, parseRobots, stripBrandSuffix } from '@/lib/seo'
import { topicPath } from '@/lib/insights'
import ViewTracker from '@/app/components/insights/ViewTracker'

// ── Caching ──────────────────────────────────────────────────────────────────
// Articles are rendered on first request and then served from cache for an
// hour (ISR). Previously every view ran several queries plus a view-count
// UPDATE, which kept the Neon database awake around the clock and exhausted
// its monthly compute quota (see lib/insights-cache.ts). Editor saves still
// refresh the cached page immediately via lib/revalidate-insights.ts. If the
// database is unavailable when a cached page is due for refresh, Next.js keeps
// serving the last good version instead of an error.
// Must be a literal for Next.js; keep in step with INSIGHTS_REVALIDATE_SECONDS.
export const revalidate = 3600

// No articles are prerendered at build time (so builds don't need the
// database); each one is generated on its first request and then cached.
export async function generateStaticParams() {
  return []
}

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await prisma.post.findUnique({
    where: { slug, status: 'PUBLISHED' },
    include: { seo: true, author: true, featuredImage: true, category: true },
  })

  if (!post) return { title: 'Not Found', robots: { index: false, follow: false } }

  const seo = post.seo
  const selfUrl = insightUrl(post.slug)

  // ── Canonical ──────────────────────────────────────────────────────────
  // Always self-referencing. The stored post_seo.canonicalUrl is not
  // trustworthy: it was saved as https://99visualsolutions.com/... (another
  // domain), and when an article is renamed it keeps pointing at the OLD
  // slug — a same-host URL that now 404s. Honouring "any production-host
  // canonical" therefore sent renamed articles' canonicals to a dead URL and
  // (via the matching sitemap filter) dropped them from sitemap.xml. The
  // editor has no canonical field, so there is no intentional cross-page
  // canonical to preserve.
  const canonical = selfUrl

  // ── Title / description ────────────────────────────────────────────────
  // The root layout template appends " | 99 Visual Solutions", so any brand
  // suffix already typed into the CMS meta title is stripped first.
  const title = stripBrandSuffix(seo?.metaTitle || post.title)
  // Search engines cut titles at roughly 60 characters, and Bing flags
  // longer ones as an error. When the brand suffix would push the title past
  // that, it is left off and the article's own title is used as-is.
  const BRAND_SUFFIX_TEXT = ' | 99 Visual Solutions'
  const MAX_TITLE_LENGTH = 60
  const pageTitle =
    title.length + BRAND_SUFFIX_TEXT.length > MAX_TITLE_LENGTH ? { absolute: title } : title
  // A meta description that ends in " | 99 Visual Solutions" is a title
  // pasted into the wrong field (live on one article); the excerpt is the
  // better summary then. Either way it is fitted to ~155 characters.
  const storedDescription =
    seo?.metaDescription && stripBrandSuffix(seo.metaDescription) === seo.metaDescription.trim()
      ? seo.metaDescription
      : ''
  const description = metaDescription(storedDescription || post.excerpt || post.title)

  // ── Social ─────────────────────────────────────────────────────────────
  // ogTitle/ogDescription/twitterTitle/twitterDescription are not editable
  // in the admin UI, so they went stale whenever a post was renamed (two
  // live articles were sharing another article's OG title). Social text is
  // therefore derived from the same fields as the page itself. The
  // featured image is preferred because it is what the article displays.
  const socialTitle = stripBrandSuffix(post.title)
  const socialDescription = post.excerpt || description
  // Falls back to the site default (as /insights does): a page-level
  // openGraph replaces the layout's, so articles without a featured image
  // were shared with no preview image at all.
  const ogImage = post.featuredImage?.url || seo?.ogImage || `${BASE}/images/home-og.jpg`

  return {
    title: pageTitle,
    description,
    alternates: { canonical },
    openGraph: {
      title: socialTitle,
      description: socialDescription,
      url: selfUrl,
      siteName: '99 Visual Solutions',
      type: 'article',
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: [post.author.name],
      section: post.category?.name,
      ...(ogImage && {
        images: [{
          url: ogImage,
          ...(post.featuredImage?.width && post.featuredImage?.height && ogImage === post.featuredImage.url
            ? { width: post.featuredImage.width, height: post.featuredImage.height }
            : {}),
          alt: post.featuredImage?.altText || post.title,
        }],
      }),
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: socialDescription,
      ...(ogImage && { images: [ogImage] }),
    },
    robots: parseRobots(seo?.robots),
  }
}

// ─── Signature element: a "reading meter" — ticks that visualize length ───
// instead of stating minutes as bare text. Ties the agency's visual identity
// (99 Visual Solutions) to a small piece of real information on the page.
function ReadingMeter({ minutes, color }: { minutes: number; color: string }) {
  const TOTAL = 8
  const filled = Math.max(1, Math.min(minutes, TOTAL))
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-end gap-[3px]" aria-hidden="true">
        {Array.from({ length: TOTAL }).map((_, i) => (
          <span
            key={i}
            className="w-[3px] rounded-full transition-colors"
            style={{
              height: i === 0 ? 6 : 6 + i * 1.4,
              backgroundColor: i < filled ? color : '#2a2d35',
            }}
          />
        ))}
      </div>
      <span className="text-sm text-gray-400">
        {minutes} min read
      </span>
    </div>
  )
}

function ShareButtons({ slug, title }: { slug: string; title: string }) {
  const base = BASE + '/insights/'
  const url = base + slug
  const twitterHref =
    'https://twitter.com/intent/tweet?text=' +
    encodeURIComponent(title) +
    '&url=' +
    encodeURIComponent(url)
  const linkedinHref =
    'https://www.linkedin.com/sharing/share-offsite/?url=' +
    encodeURIComponent(url)
  const facebookHref =
    'https://www.facebook.com/sharer/sharer.php?u=' +
    encodeURIComponent(url)
  const whatsappHref =
    'https://api.whatsapp.com/send?text=' +
    encodeURIComponent(title + ' ' + url)

  const cls =
    'group flex items-center justify-center w-11 h-11 rounded-full bg-gray-900 border border-gray-800 text-gray-400 transition-all hover:border-orange-500/50 hover:text-orange-400 hover:-translate-y-0.5'

  return (
    <div className="flex items-center gap-2.5">
      <a href={twitterHref} target="_blank" rel="noopener noreferrer" aria-label="Share on X" className={cls}>
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.259 5.632 5.905-5.632zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      </a>
      <a href={linkedinHref} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn" className={cls}>
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
        </svg>
      </a>
      <a href={facebookHref} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook" className={cls}>
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      </a>
      <a href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp" className={cls}>
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>
    </div>
  )
}

export default async function InsightPostPage({ params }: Props) {
  const { slug } = await params

  const post = await prisma.post.findUnique({
    where: { slug, status: 'PUBLISHED' },
    include: {
      author: true,
      category: true,
      featuredImage: true,
      tags: { include: { tag: true } },
      seo: true,
    },
  })

  if (!post) notFound()

  // View counting moved out of rendering: the page is now cached, so the
  // count is recorded by <ViewTracker /> (client) → POST /api/insights/view,
  // which skips crawlers. See that route for details.

  // Related articles: same-topic posts first, then the newest other posts to
  // fill the remaining slots. Topic-only matching left most articles with no
  // links to any other article (5 articles spread over 4 topics), so Google
  // could only reach them from /insights. noindex posts are excluded so the
  // sidebar never points at a page that is kept out of the index.
  const RELATED_LIMIT = 3
  const relatedWhere = {
    status: 'PUBLISHED',
    id: { not: post.id },
    NOT: { seo: { robots: { contains: 'noindex' } } },
  }
  const relatedInclude = { author: true, category: true, featuredImage: true }
  const [sameTopicPosts, latestPosts, allCategories] = await Promise.all([
    prisma.post.findMany({
      where: { ...relatedWhere, categoryId: post.categoryId },
      include: relatedInclude,
      take: RELATED_LIMIT,
      orderBy: { publishedAt: 'desc' },
    }),
    prisma.post.findMany({
      where: { ...relatedWhere, categoryId: { not: post.categoryId } },
      include: relatedInclude,
      take: RELATED_LIMIT,
      orderBy: { publishedAt: 'desc' },
    }),
    // Topics with published articles only (empty topic pages are 404s);
    // counts exclude drafts.
    prisma.category.findMany({
      where: { posts: { some: { status: 'PUBLISHED' } } },
      orderBy: { name: 'asc' },
      include: { _count: { select: { posts: { where: { status: 'PUBLISHED' } } } } },
    }),
  ])
  const relatedPosts = [...sameTopicPosts, ...latestPosts].slice(0, RELATED_LIMIT)

  const accent = post.category.color || '#f97316'
  const CategoryIcon = getCategoryIcon(post.category.slug, post.category.name)
  // Title first: it is the most specific signal of what the article covers.
  const relatedService =
    getRelatedService(post.title) ?? getRelatedService(post.category.name, post.category.slug)

  // Headings get stable ids injected server-side so the Table of Contents
  // (and any #anchor deep link) has something real to target — the editor's
  // raw HTML has no ids of its own. Images pasted in from ChatGPT
  // (images.openai.com) are dropped first; see stripForeignImages.ts.
  const { html: contentHtml, headings } = extractHeadings(stripForeignImages(sanitizeArticleHtml(post.content)))

  // ── Structured data ──────────────────────────────────────────────────────
  // One @graph: the shared Organization/WebSite entities (same @ids used on
  // every page), a WebPage, the BlogPosting and a BreadcrumbList that
  // mirrors the visible breadcrumb nav below. Every value comes from the
  // same post record that renders the visible headline, byline, dates and
  // featured image, so the markup always matches what readers see.
  const pageUrl = insightUrl(post.slug)
  const featuredImageNode = post.featuredImage?.url
    ? {
        '@type': 'ImageObject',
        url: post.featuredImage.url,
        ...(post.featuredImage.width && { width: post.featuredImage.width }),
        ...(post.featuredImage.height && { height: post.featuredImage.height }),
      }
    : undefined
  const breadcrumbNode = breadcrumbFromItems([
    { name: 'Home', url: '/' },
    { name: 'Insights', url: '/insights' },
    { name: post.category.name, url: topicPath(post.category.slug) },
    { name: post.title, url: `/insights/${post.slug}` },
  ])
  const jsonLd = buildGraph(
    orgSchema,
    websiteSchema,
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: post.title,
      ...(post.excerpt && { description: post.excerpt }),
      inLanguage: 'en',
      isPartOf: { '@id': `${BASE}/#website` },
      breadcrumb: { '@id': breadcrumbNode['@id'] },
      ...(featuredImageNode && { primaryImageOfPage: featuredImageNode }),
    },
    {
      '@type': 'BlogPosting',
      '@id': `${pageUrl}#article`,
      headline: post.title,
      ...(post.excerpt && { description: post.excerpt }),
      ...(featuredImageNode && { image: featuredImageNode }),
      ...(post.tags.length > 0 && { keywords: post.tags.map(({ tag }: { tag: { name: string } }) => tag.name).join(', ') }),
      articleSection: post.category.name,
      inLanguage: 'en',
      author: authorSchema(post.author),
      publisher: { '@id': `${BASE}/#organization` },
      // Date objects; buildGraph() validates and serialises them (lib/schema-date.ts).
      // dateModified is omitted if it would precede datePublished (possible
      // when an editor back/forward-dates publishedAt), which Google treats
      // as contradictory.
      datePublished: post.publishedAt,
      ...(!(post.publishedAt && post.updatedAt < post.publishedAt) && {
        dateModified: post.updatedAt,
      }),
      url: pageUrl,
      mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
      isPartOf: { '@id': `${BASE}/#website` },
    },
    breadcrumbNode,
  )

  return (
    <>
      <ViewTracker slug={post.slug} />
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />
      <main className="min-h-screen bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-32 pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-16">

            {/* Main Article */}
            <article>

              {/* fade={false}: title block is the above-the-fold LCP area. */}
              <Reveal fade={false}>
                {/* Visually hidden (sr-only) by design choice, like /about:
                    still in the HTML for screen readers and crawlers, and
                    still described by the BreadcrumbList JSON-LD. */}
                <nav aria-label="Breadcrumb" className="sr-only">
                  <Link href="/" className="hover:text-orange-400 transition-colors">Home</Link>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-700" strokeWidth={2} aria-hidden="true" />
                  <Link href="/insights" className="hover:text-orange-400 transition-colors">Insights</Link>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-700" strokeWidth={2} aria-hidden="true" />
                  <Link href={topicPath(post.category.slug)} className="hover:text-orange-400 transition-colors">{post.category.name}</Link>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-700" strokeWidth={2} aria-hidden="true" />
                  <span className="text-gray-500 truncate max-w-xs" aria-current="page">{post.title}</span>
                </nav>

                <div className="flex items-center gap-2 flex-wrap mb-7">
                  <Link
                    href={topicPath(post.category.slug)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase transition-colors"
                    style={{
                      backgroundColor: accent + '18',
                      color: accent,
                    }}
                  >
                    <CategoryIcon className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                    {post.category.name}
                  </Link>
                  {post.tags.map(({ tag }) => (
                    <Link
                      key={tag.id}
                      href={'/insights?tag=' + tag.slug}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-gray-900 border border-gray-800 text-gray-500 hover:text-white hover:border-gray-700 transition-colors"
                    >
                      {tag.name}
                    </Link>
                  ))}
                </div>

                {/* Fluid title — scales continuously between mobile and
                    desktop instead of jumping at a single breakpoint. */}
                <h1
                  className="font-serif font-bold text-white mb-5 leading-[1.08] tracking-tight"
                  style={{ fontSize: 'clamp(1.4rem, 1.1rem + 1.3vw, 2.1rem)', textWrap: 'balance' as any }}
                >
                  {post.title}
                </h1>

                {post.excerpt && (
                  <p
                    className="text-gray-400 leading-relaxed mb-8 max-w-2xl"
                    style={{ fontSize: 'clamp(0.9rem, 0.86rem + 0.2vw, 1rem)' }}
                  >
                    {post.excerpt}
                  </p>
                )}

                {/* thin accent rule — echoes the category color, quiet signature */}
                <div
                  className="h-px w-full mb-8"
                  style={{ background: `linear-gradient(90deg, ${accent}, transparent 60%)` }}
                />

                <div className="flex items-center justify-between gap-6 mb-10 pb-8 border-b border-gray-800 flex-wrap">
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-orange-500/15 border border-orange-500/30 flex items-center justify-center">
                        <span className="text-orange-400 text-sm font-semibold">
                          {post.author.name.charAt(0)}
                        </span>
                      </div>
                      <div className="leading-tight">
                        <p className="text-white text-sm font-medium">{post.author.name}</p>
                        {post.publishedAt && (
                          <time dateTime={post.publishedAt.toISOString()} className="text-gray-500 text-xs">
                            {new Date(post.publishedAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </time>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-5">
                    <ReadingMeter minutes={post.readingTime} color={accent} />
                    <span className="text-gray-700">·</span>
                    <span className="text-sm text-gray-500">{post.viewCount.toLocaleString('en-IN')} views</span>
                  </div>
                </div>
              </Reveal>

              {post.featuredImage && (
                <Reveal delay={0.08} fade={false}>
                  <div className="relative w-full rounded-3xl overflow-hidden mb-10 bg-gray-900 flex items-center justify-center max-h-[560px] border border-gray-800/60">
                    <div
                      className="absolute inset-0"
                      style={{ background: `radial-gradient(circle at 50% 50%, ${accent}14, transparent 65%)` }}
                    />
                    <Image
                      src={post.featuredImage.url}
                      alt={post.featuredImage.altText || post.title}
                      width={1200}
                      height={675}
                      className="relative w-full h-auto max-h-[560px] object-contain"
                      priority
                    />
                  </div>
                </Reveal>
              )}

              <TableOfContents headings={headings} accent={accent} variant="mobile" />

              <PostViewer
                html={contentHtml}
                postTitle={post.title}
                postUrl={`/insights/${post.slug}`}
              />
              <style>{`
                .article-content { color: #d1d5db; font-size: 1.09rem; line-height: 1.9; max-width: 68ch; }
                .article-content > p:first-of-type::first-letter {
                  font-family: ui-serif, Georgia, serif;
                  float: left;
                  font-size: 3.6rem;
                  line-height: 0.85;
                  font-weight: 700;
                  color: ${accent};
                  padding-right: 0.6rem;
                  padding-top: 0.3rem;
                }
                .article-content table { border-collapse: collapse; width: 100%; margin: 1.5rem 0; }
                .article-content td, .article-content th { padding: 10px 14px; text-align: left; min-width: 80px; border-bottom: 1px solid #1f2937; }
                .article-content th { font-weight: 600; color: #f9fafb; }
                .article-content td { color: #d1d5db; }
                .article-content h1,
                .article-content h2,
                .article-content h3,
                .article-content h4 { font-family: ui-serif, Georgia, serif; color: #ffffff; font-weight: 700; margin-top: 2.75rem; margin-bottom: 1rem; letter-spacing: -0.01em; scroll-margin-top: 6.5rem; }
                .article-content h2 { font-size: 1.6rem; }
                .article-content h3 { font-size: 1.3rem; }
                .article-content figure { margin: 2rem 0; }
                .article-content figcaption { text-align: center; font-size: 0.85rem; color: #6b7280; margin-top: 0.6rem; }
                .article-content p { margin-bottom: 1.4rem; color: #d1d5db; }
                .article-content a { color: ${accent}; text-decoration: none; border-bottom: 1px solid ${accent}55; }
                .article-content a:hover { border-bottom-color: ${accent}; }
                .article-content strong { color: #ffffff; font-weight: 600; }
                .article-content ul,
                .article-content ol { color: #d1d5db; padding-left: 1.5rem; margin-bottom: 1.4rem; }
                .article-content li { margin-bottom: 0.55rem; }
                .article-content blockquote { border-left: 3px solid ${accent}; padding-left: 1.25rem; color: #9ca3af; font-style: italic; margin: 2rem 0; }
                .article-content code { color: ${accent}; background: #1f2937; padding: 2px 6px; border-radius: 4px; font-size: 0.9em; }
                .article-content pre { background: #14161b; border: 1px solid #262a33; border-radius: 12px; padding: 1.15rem; overflow-x: auto; margin-bottom: 1.4rem; }
                .article-content img { border-radius: 14px; max-width: 100%; }
              `}</style>

              <div className="mt-16 pt-8 border-t border-gray-800 flex items-center justify-between flex-wrap gap-4">
                <p className="text-gray-400 text-sm">Share this article</p>
                <ShareButtons slug={post.slug} title={post.title} />
              </div>

              {post.author.bio && (
                <div className="mt-8 p-7 bg-gray-900/60 border border-gray-800 rounded-3xl">
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-full bg-orange-500/15 border border-orange-500/30 flex items-center justify-center flex-shrink-0">
                      <span className="text-orange-400 text-xl font-semibold">
                        {post.author.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Written by</p>
                      <p className="text-white font-semibold mb-1.5">{post.author.name}</p>
                      <p className="text-gray-400 text-sm leading-relaxed">{post.author.bio}</p>
                    </div>
                  </div>
                </div>
              )}
            </article>

            {/* Sidebar */}
            <aside className="space-y-6 lg:pt-16">

              {/* TOC + Categories are grouped under one sticky wrapper so
                  they scroll and pin together as a single unit — each was
                  previously `sticky top-8` on its own, which meant they'd
                  both try to pin at the same viewport offset and visually
                  overlap (translucent backgrounds compositing into a
                  "glass"/double-exposure look) once scrolled. Related
                  Articles stays outside this wrapper and scrolls normally,
                  as before. */}
              <div className="lg:sticky lg:top-8 space-y-6">
                <TableOfContents headings={headings} accent={accent} variant="desktop" />

                <div className="bg-gray-900/60 border border-gray-800 rounded-3xl p-6">
                  <h3 className="text-white font-semibold mb-5 text-xs uppercase tracking-widest">Categories</h3>
                  <div className="space-y-0.5">
                    {allCategories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={topicPath(cat.slug)}
                        className="flex items-center justify-between group py-2.5 border-b border-gray-800/70 last:border-0"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: cat.color || '#f97316' }}
                          />
                          <span className="text-gray-400 group-hover:text-white text-sm transition-colors">
                            {cat.name}
                          </span>
                        </div>
                        <span className="text-gray-600 text-xs tabular-nums">{cat._count.posts}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {relatedService && (
                <div className="bg-gray-900/60 border border-gray-800 rounded-3xl p-6">
                  <h3 className="text-white font-semibold mb-3 text-xs uppercase tracking-widest">Related Service</h3>
                  <Link
                    href={relatedService.href}
                    className="group flex items-center justify-between gap-3 text-gray-300 hover:text-orange-400 transition-colors text-sm font-medium"
                  >
                    <span>{relatedService.label} services</span>
                    <ChevronRight className="w-4 h-4 flex-shrink-0 transition-transform group-hover:translate-x-0.5" strokeWidth={2} aria-hidden="true" />
                  </Link>
                </div>
              )}

              {relatedPosts.length > 0 && (
                <div className="bg-gray-900/60 border border-gray-800 rounded-3xl p-6">
                  <h3 className="text-white font-semibold mb-5 text-xs uppercase tracking-widest">Related Articles</h3>
                  <div className="space-y-5">
                    {relatedPosts.map((related) => (
                      <Link
                        key={related.id}
                        href={'/insights/' + related.slug}
                        className="group block"
                      >
                        <div className="relative h-32 rounded-2xl overflow-hidden mb-3 bg-gray-800">
                          {related.featuredImage ? (
                            <Image
                              src={related.featuredImage.url}
                              alt={related.title}
                              fill
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="text-2xl font-bold text-gray-700">99</span>
                            </div>
                          )}
                        </div>
                        <p className="text-gray-300 text-sm font-medium group-hover:text-orange-400 transition-colors line-clamp-2 leading-snug">
                          {related.title}
                        </p>
                        <p className="text-gray-600 text-xs mt-1.5">{related.readingTime} min read</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}