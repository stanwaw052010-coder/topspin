import 'server-only';
import fs from 'node:fs';
import path from 'node:path';

/** Images available to editors (art direction renders first, then product renders). */
export function mediaLibrary() {
  const dir = (d: string) => {
    try {
      return fs.readdirSync(path.join(process.cwd(), 'public', 'img', d)).filter((f) => /\.(webp|png|jpg)$/.test(f)).sort().map((f) => `/img/${d}/${f}`);
    } catch {
      return [];
    }
  };
  return [...dir('art'), ...dir('p').filter((f) => f.endsWith('-1.webp'))];
}
