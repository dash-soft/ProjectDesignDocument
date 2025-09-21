// mdsvex-based content index using import.meta.glob
// Discover docs under src/content/docs/**

export interface NavigationItem {
  title: string;
  url: string;
  items?: NavigationItem[];
}

export interface NavigationData {
  versions: string[];
  navMain: NavigationItem[];
}

type SvxModule = {
  default: unknown; // Svelte component
  metadata?: {
    title?: string;
    category?: string;
    order?: number;
    slug?: string;
  };
};

// Eagerly import all .svx modules to access metadata at build time (SSR-safe)
const modules = import.meta.glob('/src/content/docs/**/*.svx', { eager: true }) as Record<string, SvxModule>;

// Route index to map URLs to components
const routeIndex = new Map<string, unknown>();

function pathToParts(pathname: string): { version: string; category?: string; slug?: string; isMain: boolean } | null {
  // pathname like /src/content/docs/1.0.1/main.svx
  // or /src/content/docs/1.0.1/Building Your Application/Routing.svx
  const parts = pathname.split('/').filter(Boolean);
  const idx = parts.indexOf('docs');
  if (idx === -1 || idx + 1 >= parts.length) return null;
  const version = parts[idx + 1];
  if (parts.length === idx + 3) {
    // main.svx
    return { version, isMain: true };
  }
  const category = decodeURIComponent(parts[idx + 2]);
  const slugWithExt = parts[parts.length - 1];
  const slug = slugWithExt.replace(/\.svx$/, '');
  return { version, category, slug, isMain: false };
}

function titleFrom(module: SvxModule, fallback: string): string {
  const t = module.metadata?.title;
  if (t) return t;
  // format fallback
  return fallback.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function buildNavigation(): NavigationData {
  const byVersion: Map<string, { categoryMap: Map<string, NavigationItem>; mains: string[] }> = new Map();

  for (const [pathname, mod] of Object.entries(modules)) {
    const parts = pathToParts(pathname);
    if (!parts) continue;
    const versionEntry: { categoryMap: Map<string, NavigationItem>; mains: string[] } =
      byVersion.get(parts.version) ?? { categoryMap: new Map<string, NavigationItem>(), mains: [] as string[] };
    byVersion.set(parts.version, versionEntry);

    if (parts.isMain) {
      versionEntry.mains.push(parts.version);
      continue;
    }

      const categoryFs = parts.category || 'General';
    const categoryTitle = titleFrom(mod, mod.metadata?.category || categoryFs);
    const group = versionEntry.categoryMap.get(categoryTitle) ?? { title: categoryTitle, url: `/docs/${encodeURIComponent(parts.version)}`, items: [] as NavigationItem[] };
    versionEntry.categoryMap.set(categoryTitle, group);

    const itemSlug = mod.metadata?.slug || parts.slug || 'page';
    const itemTitle = titleFrom(mod, itemSlug);
    const categorySegment = mod.metadata?.category || categoryFs;
    const url = `/docs/${encodeURIComponent(parts.version)}/${encodeURIComponent(categorySegment)}/${encodeURIComponent(itemSlug)}`;
    (group.items as NavigationItem[]).push({ title: itemTitle, url });

    // Register in route index
    routeIndex.set(url, mod.default);
  }

  // Determine global versions list from discovered versions
  const versions = Array.from(byVersion.keys()).sort((a, b) => a.localeCompare(b));

  // By default, build navMain for the first version (can be extended to per-version switching later)
  const defaultVersion = versions[0];
  const entry = defaultVersion ? byVersion.get(defaultVersion) : undefined;
  const navMain: NavigationItem[] = entry ? Array.from(entry.categoryMap.values()).map((group) => ({
    title: group.title,
    url: group.url,
    items: (group.items ?? []).slice().sort((a, b) => a.title.localeCompare(b.title))
  })).sort((a, b) => a.title.localeCompare(b.title)) : [];

  return { versions, navMain };
}

export function resolveComponent(params: { version: string; category?: string; slug?: string }): unknown | null {
  const { version, category, slug } = params;
  if (!category && !slug) {
    // map to main.svx by convention
    const key = `/src/content/docs/${version}/main.svx`;
    const mod = modules[key];
    return mod?.default ?? null;
  }
  const key = `/src/content/docs/${version}/${category}/${slug}.svx`;
  const mod = modules[key];
  return mod?.default ?? null;
}
