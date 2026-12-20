import type { MetadataRoute } from 'next';
import portfolio from '../content/portfolio.json';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://artiosis.com';

  const pages: Array<{ path: string; priority: number }> = [
    { path: '/', priority: 1 },
    { path: '/web-experiences.html', priority: 0.9 },
    { path: '/ai-automation.html', priority: 0.9 },
    { path: '/creative-solutions.html', priority: 0.9 },
    { path: '/brand-identity-design.html', priority: 0.8 },
    { path: '/social-media-management-packages.html', priority: 0.8 },
    { path: '/small-business-website-design.html', priority: 0.8 },
    { path: '/website-developer-for-business.html', priority: 0.8 },
    { path: '/ai-automation-for-small-business.html', priority: 0.8 },
    { path: '/small-business-website-cost.html', priority: 0.8 },
    { path: '/work.html', priority: 0.8 },
    { path: '/work-design.html', priority: 0.7 },
    { path: '/work-web-ui.html', priority: 0.7 },
    { path: '/work-social-media.html', priority: 0.7 },
    { path: '/work-ai.html', priority: 0.7 },
    { path: '/privacy-policy.html', priority: 0.3 },
    { path: '/terms-and-conditions.html', priority: 0.3 },
  ];

  const caseStudies = (portfolio as Array<{ slug: string }>).map(({ slug }) => ({
    path: `/case-studies/${slug}.html`,
    priority: 0.7,
  }));

  return [...pages, ...caseStudies].map(({ path, priority }) => ({
    url: base + path,
    changeFrequency: 'monthly' as const,
    priority,
  }));
}
