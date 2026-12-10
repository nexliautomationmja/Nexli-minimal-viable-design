import type { MetadataRoute } from 'next';
import { blogPosts } from '../data/blogPosts';
import { guides } from '../data/guides';
import { PORTFOLIO_SLUGS } from '../lib/portfolio-meta';
import { NAMED_AVATARS } from '../lib/ai-avatars';
import { SITE_URL } from '../lib/site';

type Entry = MetadataRoute.Sitemap[number];
type Freq = NonNullable<Entry['changeFrequency']>;

const BUILD_TIME = new Date();

/**
 * Deliberately excluded: /qualify (a redirect now), /booking-confirmed-b and
 * the advisory funnel's inner steps — they only make sense mid-funnel and
 * are noindexed in robots.ts.
 *
 * The demo funnel, the /vslfunnel* landers, /funnel, /thank-you and
 * /free-guide were deleted; their entries came out with them. A sitemap
 * that lists a 404 is worse than one that omits a page, because it is an
 * active claim that the URL is worth crawling.
 *
 * /better-clients (the one VSL since 2026-12-07; /agency until then) and
 * /accelerator are the two ad destinations and the only funnel pages that
 * stay crawlable. Their inner steps — the
 * qualifiers, the calendars, the delivery confirmations — are in
 * robots.ts DISALLOW and are deliberately absent here.
 */
const STATIC_ROUTES: { path: string; priority: number; changeFrequency: Freq }[] = [
  { path: '/', priority: 1.0, changeFrequency: 'weekly' },
  { path: '/guides', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/rainmaker', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/better-clients', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/accelerator', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/ai-automations', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/client-dashboard', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/smart-reviews', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/portfolio', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/ai-avatars', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/blog', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/revenuecalc', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/roas-calculator', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/privacy', priority: 0.2, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.2, changeFrequency: 'yearly' },
  { path: '/contact', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/refund-policy', priority: 0.2, changeFrequency: 'yearly' },
  { path: '/delivery-policy', priority: 0.2, changeFrequency: 'yearly' },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries: Entry[] = STATIC_ROUTES.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: BUILD_TIME,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  const guideEntries: Entry[] = guides.map((g) => ({
    url: `${SITE_URL}/guides/${g.slug}`,
    lastModified: new Date(g.updatedAt),
    changeFrequency: 'monthly',
    priority: 0.9,
  }));

  const blogEntries: Entry[] = blogPosts.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: p.publishedAt ? new Date(p.publishedAt) : BUILD_TIME,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const portfolioEntries: Entry[] = PORTFOLIO_SLUGS.map((slug) => ({
    url: `${SITE_URL}/portfolio/${slug}`,
    lastModified: BUILD_TIME,
    changeFrequency: 'yearly',
    priority: 0.5,
  }));

  // Every avatar in the library has a page, Daniela too.
  const avatarEntries: Entry[] = NAMED_AVATARS.map((a) => ({
    url: `${SITE_URL}/ai-avatars/${a.slug}`,
    lastModified: BUILD_TIME,
    changeFrequency: 'monthly',
    priority: 0.4,
  }));

  return [...staticEntries, ...guideEntries, ...blogEntries, ...portfolioEntries, ...avatarEntries];
}
