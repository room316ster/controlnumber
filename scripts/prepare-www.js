/**
 * Build static web bundle into www/ for GitHub Pages and Capacitor Android APK
 */
const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const wwwDir = path.join(rootDir, 'www');

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

if (fs.existsSync(wwwDir)) {
  fs.rmSync(wwwDir, { recursive: true, force: true });
}
fs.mkdirSync(wwwDir, { recursive: true });

// Copy and strip Apps Script template scriptlet from index.html
let html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
html = html.replace(/<\?=\s*initialVerifyQuery\s*\?>/g, '');
fs.writeFileSync(path.join(wwwDir, 'index.html'), html, 'utf8');

// Copy PWA manifest & service worker
fs.copyFileSync(path.join(rootDir, 'manifest.json'), path.join(wwwDir, 'manifest.json'));
fs.copyFileSync(path.join(rootDir, 'sw.js'), path.join(wwwDir, 'sw.js'));

// Copy icons directory
const iconsSrc = path.join(rootDir, 'icons');
if (fs.existsSync(iconsSrc)) {
  copyDirRecursive(iconsSrc, path.join(wwwDir, 'icons'));
}

// Create .nojekyll for GitHub Pages
fs.writeFileSync(path.join(wwwDir, '.nojekyll'), '', 'utf8');

console.log('Built static web bundle in www/ successfully.');
