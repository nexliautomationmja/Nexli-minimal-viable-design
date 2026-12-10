import type { Guide } from './types';
import howCpaFirmsGetAdvisoryClients from './how-cpa-firms-get-advisory-clients';
import howToScaleACpaFirmWithoutHiring from './how-to-scale-a-cpa-firm-without-hiring';
import bestCpaFirmMarketingAgencies from './best-cpa-firm-marketing-agencies';
import cpaFirmLeadGeneration from './cpa-firm-lead-generation';
import whatIsTheDigitalRainmakerSystem from './what-is-the-digital-rainmaker-system';
import howMuchShouldACpaFirmSpendOnMarketing from './how-much-should-a-cpa-firm-spend-on-marketing';
import cpaFirmGrowthStrategy from './cpa-firm-growth-strategy';

export type { Guide, GuideCategory, GuideFaq, GuideSection, GuideStat, GuideTable, GuideCta } from './types';

/** Ordered by the intent we most want to be cited for. */
export const guides: Guide[] = [
  howCpaFirmsGetAdvisoryClients,
  cpaFirmGrowthStrategy,
  bestCpaFirmMarketingAgencies,
  cpaFirmLeadGeneration,
  howToScaleACpaFirmWithoutHiring,
  howMuchShouldACpaFirmSpendOnMarketing,
  whatIsTheDigitalRainmakerSystem,
];

export const getGuideBySlug = (slug: string): Guide | undefined =>
  guides.find((g) => g.slug === slug);

export const DEFAULT_GUIDE_CTA = {
  heading: 'See how established CPA firms fill their calendar with advisory clients',
  body: 'Watch the free training for CPA firm owners on who pays for tax planning, how they choose a firm, and how to be that firm. Then decide whether a call makes sense.',
  href: '/better-clients',
  label: 'Watch the training',
};
