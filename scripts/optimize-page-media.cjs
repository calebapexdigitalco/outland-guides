#!/usr/bin/env node
// Run with Node and sharp installed. --pages changes the HTML directory only.
// Derive display images from stable originals, never from our own prior output.
// Gallery lightboxes continue to use their independent full-resolution files.
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const sharp = require(require.resolve('sharp', { paths: [
  __dirname, path.join(os.homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'),
] }));
const root = path.resolve(__dirname, '../outputs');
const assets = path.join(root, 'assets');
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--pages' || !args[1])) {
  throw Error('Usage: node scripts/optimize-page-media.cjs [--pages path/to/html]');
}
const pages = args.length ? path.resolve(args[1]) : root;

const portraits = 'auto, (min-width: 1344px) 324px, (min-width: 1024px) 25vw, 48vw';
const cards = 'auto, (min-width: 1376px) 413px, (min-width: 1024px) 31vw, (min-width: 640px) 39vw, 100vw';
const hikers = 'auto, (min-width: 1376px) 628px, (min-width: 640px) 46vw, 100vw';
const wildlife = 'auto, (min-width: 1344px) 416px, (min-width: 768px) 32vw, 100vw';
const hero = '100vw';
const photos = [];
function photo(name, source, widths, quality) {
  const item = { name, source, widths, quality, variants: [] };
  photos.push(item);
  return item;
}
const caleb = photo('caleb', '533960126_10239309802262207_6571516039669717665_n.jpg', [240, 360, 480, 720, 960], 78);
const adam = photo('adam', '486383702_1313424113097195_8658247260423190260_n.jpg', [240, 360, 480, 720, 960], 78);
const sunset = photo('kilimanjaro', 'kilimanjaro-sunset-hero-2160.webp', [480, 768, 960], 73);
const lava = photo('fuego', 'fuego-gallery-lava-long-exposure.jpg', [480, 768, 960, 1280, 1440], 67);
const elephants = photo('safari', 'safari-real/hero-1920.webp', [480, 768, 960, 1280, 1440, 1920], 69);
const layout = {
  about: [[caleb, caleb.source, portraits], [adam, adam.source, portraits]],
  index: [
    [sunset, 'kilimanjaro-sunset-hero-960.webp', cards],
    [lava, 'optimized/fuego-gallery-lava-long-exposure-960.webp', cards],
    [elephants, 'safari-real/hero-960.webp', cards],
    ...['20241009-052237863', '20260626-083028518'].map(id => {
      const stem = 'kilimanjaro-photos/' + id;
      return [photo(id, stem + '-large.webp', [480, 768, 960], 71), stem + '-detail.webp', hikers];
    }),
  ],
  'volcan-de-fuego': [[lava, 'optimized/fuego-gallery-lava-long-exposure-1440.webp', hero]],
  safari: [
    [elephants, elephants.source, hero],
    ...['tarangire-elephants', 'ngorongoro-lion', 'serengeti-giraffe'].map(name => {
      const source = 'safari-real/' + name + '.webp';
      return [photo(name, source, [360, 480, 672], 72), source, wildlife];
    }),
  ],
};
// The Kilimanjaro hero already has optimized desktop and mobile picture sources.
async function generate(item) {
  for (const width of item.widths) {
    const file = 'responsive/' + item.name + '-' + width + '.webp';
    const target = path.join(assets, file);
    const { data, info } = await sharp(path.join(assets, item.source)).rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: item.quality, effort: 5, smartSubsample: true })
      .toBuffer({ resolveWithObject: true });
    if (info.width !== width) throw Error('Source too small for ' + file);
    if (!fs.existsSync(target) || !fs.readFileSync(target).equals(data)) fs.writeFileSync(target, data);
    item.variants.push({ file, width, height: info.height });
  }
}
function render(tag, item, sizes) {
  const variants = item.variants.filter(v => sizes !== cards || v.width <= 960);
  const fallback = variants.find(v => v.width >= (sizes === hero ? 1440 : 480)) || variants.at(-1);
  const srcset = variants.map(v => '/assets/' + v.file + ' ' + v.width + 'w').join(', ');
  const rest = tag.replace(/^<img\b/, '').replace(/\s*\/?>$/, '')
    .replace(/\s+(?:src|srcset|sizes|width|height|loading|decoding|fetchpriority)="[^"]*"/g, '');
  return '<img src="/assets/' + fallback.file + '" srcset="' + srcset + '" sizes="' + sizes +
    '" width="' + fallback.width + '" height="' + fallback.height + '" decoding="async" ' +
    (sizes === hero ? 'fetchpriority="high"' : 'loading="lazy"') + rest + ' />';
}
function update([page, locations]) {
  const filename = path.join(pages, page + '.html');
  const before = fs.readFileSync(filename, 'utf8');
  const missing = new Set(locations);
  const after = before.replace(/<img\b[^>]*>/g, tag => {
    const src = /\ssrc="\/assets\/([^"]+)"/.exec(tag)?.[1];
    const location = locations.find(([item, original]) =>
      original === src || item.variants.some(v => v.file === src));
    if (!location) return tag;
    missing.delete(location);
    return render(tag, location[0], location[2]);
  });
  if (missing.size) throw Error(page + ' missing images: ' + [...missing].map(loc => loc[1]).join(', '));
  return { filename, before, after };
}
async function main() {
  fs.mkdirSync(path.join(assets, 'responsive'), { recursive: true });
  await Promise.all(photos.map(generate));
  for (const { filename, before, after } of Object.entries(layout).map(update)) {
    if (before !== after) fs.writeFileSync(filename, after);
    console.log(path.basename(filename), before === after ? 'unchanged' : 'updated');
  }
}
main().catch(err => { console.error(err); process.exitCode = 1; });
