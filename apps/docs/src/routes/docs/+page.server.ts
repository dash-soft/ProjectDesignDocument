import type { PageServerLoad } from './$types';
import { promises as fs } from 'fs';
import path from 'path';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async () => {
  const docsPath = path.join(process.cwd(), 'static', 'docs');
  const entries = await fs.readdir(docsPath, { withFileTypes: true }).catch(() => []);
  const versions = entries.filter((e) => e.isDirectory()).map((e) => e.name).sort((a, b) => a.localeCompare(b));
  if (versions.length === 0) {
    return { missing: true } as any;
  }
  throw redirect(302, `/docs/${encodeURIComponent(versions[0])}`);
};
