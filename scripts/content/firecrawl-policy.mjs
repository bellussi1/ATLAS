/** True when the URL's host is `domain` or one of its subdomains. */
export const onDomain = (url, domain) => {
  try {
    const host = new URL(url).hostname;
    return host === domain || host.endsWith(`.${domain}`);
  } catch {
    return false;
  }
};

/** Usage policy a Firecrawl seed must declare for its source domain. */
export const expectedPolicy = (seed) => {
  if (onDomain(seed.url, 'wikipedia.org')) return 'open-reuse';
  if (onDomain(seed.url, 'marxists.org')) return 'reference-only';
  if (onDomain(seed.url, 'planalto.gov.br') || onDomain(seed.url, 'camara.leg.br'))
    return 'open-reuse';
  return seed.usagePolicy;
};
