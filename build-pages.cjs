// Optional Pages build command. The website is already in public/.
const fs = require('node:fs');
const path = require('node:path');
if (!fs.existsSync(path.join(__dirname, 'public', 'index.html'))) {
  throw new Error('Missing public/index.html');
}
console.log('Pages output ready in public/');
