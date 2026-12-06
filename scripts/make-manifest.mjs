import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root = path.resolve('dist');
const manifest = {};
function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else {
      const buf = fs.readFileSync(p);
      const rel = '/' + path.relative(root, p).split(path.sep).join('/');
      manifest[rel] = { hash: crypto.createHash('sha256').update(buf).digest('hex').slice(0, 32), size: buf.length };
    }
  }
}
walk(root);
fs.writeFileSync('scripts/assets-manifest.json', JSON.stringify(manifest, null, 2));
console.log('files', Object.keys(manifest).length);
