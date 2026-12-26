import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import esbuild from 'esbuild';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

function rmrf(p) {
  fs.rmSync(p, { recursive: true, force: true });
}

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function walkFiles(dir, filterFn = () => true) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, filterFn));
    else if (filterFn(full)) out.push(full);
  }
  return out;
}

function sha8(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
}

async function main() {
  rmrf(DIST);
  ensureDir(DIST);

  // 1. Transform each .jsx individually into .js (no bundling, no modules)
  const jsxFiles = [
    ...walkFiles(path.join(ROOT, 'core'), (f) => f.endsWith('.jsx')),
    ...walkFiles(path.join(ROOT, 'modulos'), (f) => f.endsWith('.jsx')),
  ].sort();

  for (const file of jsxFiles) {
    const rel = path.relative(ROOT, file);
    const destRel = rel.replace(/\.jsx$/, '.js');
    const destPath = path.join(DIST, destRel);
    ensureDir(path.dirname(destPath));
    const source = fs.readFileSync(file, 'utf8');
    const result = await esbuild.transform(source, {
      loader: 'jsx',
      jsx: 'transform',
      target: 'es2019',
      minify: true,
      sourcefile: rel,
    });
    fs.writeFileSync(destPath, result.code, 'utf8');
  }
  console.log(`Transformed ${jsxFiles.length} JSX files -> dist/`);

  // 2. Build Tailwind 3 CSS (invoke CLI via node directly to avoid shell quoting issues with spaces/parens)
  const twCli = path.join(ROOT, 'node_modules', 'tailwindcss', 'lib', 'cli.js');
  const cssOut = path.join(DIST, 'styles', 'tailwind.css');
  ensureDir(path.dirname(cssOut));
  execFileSync(
    process.execPath,
    [twCli, '-i', './src/tailwind.css', '-o', cssOut, '--minify'],
    { stdio: 'inherit', cwd: ROOT }
  );

  // 3. Copy static files and asset directories
  for (const f of ['index.html', 'sw.js', 'manifest.json']) {
    if (fs.existsSync(path.join(ROOT, f))) {
      fs.copyFileSync(path.join(ROOT, f), path.join(DIST, f));
    }
  }
  copyDir(path.join(ROOT, 'art'), path.join(DIST, 'art'));
  copyDir(path.join(ROOT, 'icons'), path.join(DIST, 'icons'));
  copyDir(path.join(ROOT, 'dados'), path.join(DIST, 'dados'));

  // 4. Compute per-file SHA-256 hashes (8 chars) for cache-busting query params
  const distFiles = walkFiles(DIST, (f) => path.basename(f) !== 'sw.js').sort();
  const hashByRel = new Map();
  const globalHash = crypto.createHash('sha256');
  for (const full of distFiles) {
    const rel = path.relative(DIST, full).replace(/\\/g, '/');
    const h = sha8(fs.readFileSync(full));
    hashByRel.set(rel, h);
    globalHash.update(`${rel}:${h}\n`);
  }

  // 5. Append ?v=<hash> to local CSS and JS references in dist/index.html
  const distIndexPath = path.join(DIST, 'index.html');
  let indexHtml = fs.readFileSync(distIndexPath, 'utf8');
  const precacheUrls = [
    './',
    './index.html',
    './manifest.json',
    './icons/favicon-32.png',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './icons/icon-maskable-512.png',
    './icons/apple-touch-icon.png'
  ];

  indexHtml = indexHtml.replace(
    /(href|src)="\.\/((?:styles\/[^"]+\.css|(?:core|modulos)\/[^"]+\.js))(?:\?[^"]*)?"/g,
    (match, attr, relPath) => {
      const h = hashByRel.get(relPath);
      if (!h) return match;
      const versioned = `./${relPath}?v=${h}`;
      if (!precacheUrls.includes(versioned)) precacheUrls.push(versioned);
      return `${attr}="${versioned}"`;
    }
  );
  fs.writeFileSync(distIndexPath, indexHtml, 'utf8');

  // Include final index.html hash in global build hash so any change bumps cache name
  globalHash.update(`index.html:${sha8(Buffer.from(indexHtml))}\n`);
  const buildHash = globalHash.digest('hex').slice(0, 10);
  const cacheName = `the-one-hub-${buildHash}`;

  // 6. Inject __CACHE_NAME__ and __PRECACHE_URLS__ into dist/sw.js
  const distSwPath = path.join(DIST, 'sw.js');
  let swCode = fs.readFileSync(distSwPath, 'utf8');
  swCode = swCode
    .replace('__CACHE_NAME__', cacheName)
    .replace('__PRECACHE_URLS__', JSON.stringify(precacheUrls));
  fs.writeFileSync(distSwPath, swCode, 'utf8');

  console.log(`Build finished -> dist/ (cache: ${cacheName}, precache: ${precacheUrls.length} URLs)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
