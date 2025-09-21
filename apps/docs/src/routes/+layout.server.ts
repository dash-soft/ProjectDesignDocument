import type { LayoutServerLoad } from './$types';
import { buildNavigation } from '$lib/content-index';

export const load: LayoutServerLoad = async () => {
  // Build navigation at request time from mdsvex glob (already eagerly imported)
  const navData = buildNavigation();
  return { navData };
};
