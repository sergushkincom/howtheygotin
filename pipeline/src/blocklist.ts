const BLOCKED_HOSTS = [
  "thehackernews.com",
  "www.thehackernews.com",
];

const SKIP_FETCH_HOSTS = [
  "news.ycombinator.com",
  "hn.algolia.com",
  "twitter.com",
  "x.com",
  "www.twitter.com",
  "www.x.com",
  "facebook.com",
  "www.facebook.com",
  "linkedin.com",
  "www.linkedin.com",
  "reddit.com",
  "www.reddit.com",
  "youtube.com",
  "www.youtube.com",
];

export function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export function isBlockedHost(host: string): boolean {
  return BLOCKED_HOSTS.some((blocked) => host === blocked || host.endsWith(`.${blocked}`));
}

export function shouldSkipFetch(url: string): boolean {
  const host = hostOf(url);
  if (!host) return true;
  if (isBlockedHost(host)) return true;
  return SKIP_FETCH_HOSTS.some((skip) => host === skip || host.endsWith(`.${skip}`));
}

export function isBlockedUrl(url: string): boolean {
  const host = hostOf(url);
  return host ? isBlockedHost(host) : true;
}
