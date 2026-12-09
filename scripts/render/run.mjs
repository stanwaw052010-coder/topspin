// Offline product render pipeline: node scripts/render/run.mjs [filter]
import { createRequire } from 'module';
import fs from 'node:fs';
import path from 'node:path';
import { startServer } from './server.mjs';
const require = createRequire(import.meta.url);
const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright');
const sharp = require('sharp');

const jobsFile = process.env.JOBS || './jobs.mjs';
const { jobs } = await import(jobsFile);
const filter = process.argv[2];
const ROOT = path.resolve(new URL('../../', import.meta.url).pathname);

const server = await startServer(4789 + Number(process.env.SHARD || 0));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto('http://localhost:' + (4789 + Number(process.env.SHARD || 0)) + '/scripts/render/scene.html');
await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });

const shard = Number(process.env.SHARD || 0), shards = Number(process.env.SHARDS || 1);
const list = jobs.filter((j, i) => (!filter || j.out.includes(filter)) && i % shards === shard);
for (const job of list) {
  const t0 = Date.now();
  const url = await page.evaluate((j) => window.renderJob(j), job);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  const outPath = path.isAbsolute(job.out) ? job.out : path.join(ROOT, job.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  let img = sharp(buf);
  if (job.resize) img = img.resize(job.resize[0], job.resize[1]);
  if (outPath.endsWith('.png')) await img.png().toFile(outPath);
  else await img.webp({ quality: job.quality ?? 84, alphaQuality: 90, effort: 5 }).toFile(outPath);
  console.log('rendered', job.out, Date.now() - t0, 'ms');
}
await browser.close();
server.close();
