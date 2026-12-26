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

function walkJsx(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkJsx(full));
    else if (entry.name.endsWith('.jsx')) out.push(full);
  }
  return out;
}

async function main() {
  rmrf(DIST);
  ensureDir(DIST);

  // 1. Transform each .jsx individually into .js (no bundling, no modules)
  const jsxFiles = [
    ...walkJsx(path.join(ROOT, 'core')),
    ...walkJsx(path.join(ROOT, 'modulos')),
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
  for (const f of ['index.html', 'sw.js', 'manifest.json', 'icon.svg']) {
    if (fs.existsSync(path.join(ROOT, f))) {
      fs.copyFileSync(path.join(ROOT, f), path.join(DIST, f));
    }
  }
  copyDir(path.join(ROOT, 'art'), path.join(DIST, 'art'));
  copyDir(path.join(ROOT, 'dados'), path.join(DIST, 'dados'));

  console.log('Build finished -> dist/');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
