import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { resolveComponent } from '$lib/content-index';

export const load: PageServerLoad = async ({ params }) => {
  const version = decodeURIComponent(params.version ?? '');
  const component = resolveComponent({ version });
  if (!component) {
    throw error(404, 'Version page not found');
  }
  return {};
};
