import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { resolveComponent } from '$lib/content-index';

export const load: PageServerLoad = async ({ params }) => {
  const version = decodeURIComponent(params.version ?? '');
  const category = decodeURIComponent(params.category ?? '');
  const slug = decodeURIComponent(params.slug ?? '');
  const component = resolveComponent({ version, category, slug });
  if (!component) {
    throw error(404, 'Documentation page not found');
  }
  return {};
};
