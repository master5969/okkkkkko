// Copy the static website into the Cloudflare Pages output directory.
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const output = path.join(root, 'dist');
fs.mkdirSync(output, { recursive: true });
for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  if (entry.isFile() && ['.html', '.css', '.js', '.svg'].includes(path.extname(entry.name))) {
    fs.copyFileSync(path.join(root, entry.name), path.join(output, entry.name));
  }
}
for (const folder of ['assets', 'audio']) {
  fs.cpSync(path.join(root, folder), path.join(output, folder), { recursive: true });
}
if (!fs.existsSync(path.join(output, 'index.html'))) throw new Error('Missing index.html');
console.log('Pages output ready in dist/');
