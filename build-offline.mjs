import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';

const dist = new URL('./dist/', import.meta.url);
const output = process.argv[2];
if (!output) throw new Error('Specify an output HTML file.');

const text = path => readFileSync(new URL(path.replace(/^\//, ''), dist), 'utf8');
function list(directory) {
  return readdirSync(new URL(directory + '/', dist), {withFileTypes: true}).flatMap(item => {
    const path = join(directory, item.name);
    return item.isDirectory() ? list(path) : '/' + path;
  });
}

const assets = list('assets');
const paths = new Set(assets.filter(path => !/\.(?:js|mjs|css)$/i.test(path)));
const mime = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif',
  '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff': 'font/woff',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.mp4': 'video/mp4'
};
const documents = {};
const referenced = new Set();
const projectData = JSON.parse(text('portfolio-projects.json'));
const projects = Object.fromEntries(Object.entries(projectData).map(([key, {cover, ...project}]) => [key, project]));
const designs = JSON.parse(text('playground-items.json'));
const scriptEnd = /<\/script/gi;
const escapeScript = source => source.replace(scriptEnd, '<\\/script');
const json = value => escapeScript(JSON.stringify(value));
const replaceAsset = (value, wrapper) => value.replace(/\/assets\/[\w%./-]+/g, path => {
  if (!paths.has(path)) return path;
  referenced.add(path);
  return wrapper(path);
});

function markup(html) {
  return html
    .replace(/<link\b[^>]*(?:rel="modulepreload"|data-framer-bundle)[^>]*>/gi, '')
    .replace(/<link\b[^>]*href="(\/[^"]+\.css)"[^>]*>/gi, (_, path) => '<style>' + text(path) + '</style>')
    .replace(/<script\b([^>]*)\bsrc="(\/[^"]+\.(?:m?js))"[^>]*><\/script>/gi, (_, attrs, path) => {
      const name = basename(path);
      if (path.startsWith('/assets/') || name === 'portfolio-document.js') return '';
      if (attrs.includes('type="module"')) throw new Error('Offline document needs module support for ' + path);
      return '<script data-offline-defer>' + escapeScript(text(path)) + '</script>';
    });
}

function offlineDocument(path) {
  const original = text(path + 'index.html');
  const scripts = [];
  let html = markup(original)
    .replace(/<script>if\(window\.parent!==window[\s\S]*?<\/script>/, '')
    .replace(/<html(?=\s|>)/i, '<html class="portfolio-embedded"')
    .replace(/<script data-offline-defer>([\s\S]*?)<\/script>/g, (_, js) => {
      scripts.push('<script>' + js + '</script>');
      return '';
    });
  html = html.replace('</body>', () => scripts.join('\n') + '</body>');
  html = replaceAsset(html, asset => '%PORTFOLIO_ASSET:' + asset + '%');
  const bridge = `<script>
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href]');
    const href = link?.getAttribute('href');
    if (!href || !/^\\/(?:work(?:\\/[^/#?]+)?|playground|about|contact)?\\/?$/.test(href)) return;
    event.preventDefault();
    window.parent.postMessage({type:'portfolio-navigation',path:href}, '*');
  });
  </script>`;
  return html.replace('</body>', () => bridge + '</body>');
}

for (const path of ['/about/','/contact/',...Object.values(projects).map(project => '/work/' + project.slug + '/')]) {
  documents[path] = offlineDocument(path);
}
let html = markup(text('index.html'))
  .replace(/<script data-offline-defer>[\s\S]*?<\/script>/, '<!-- PORTFOLIO_SCRIPT -->')
  .replace(/href="(\/[^"]*)" data-route=/g, (_, path) => 'href="' + (path === '/' ? '#/' : '#' + path) + '" data-route=')
  .replace(/<link[^>]+rel="preload"[^>]*>/g,'');
html = replaceAsset(html, asset => '%PORTFOLIO_ASSET:' + asset + '%');
const script = text('portfolio-desktop.js');
replaceAsset(script, path => path);
for (const item of designs) referenced.add(item.src);
const bundleAssets = Object.fromEntries([...referenced].map(path => {
  const data = readFileSync(new URL(path.slice(1), dist)).toString('base64');
  return [path, [mime[extname(path)] ?? 'application/octet-stream', data]];
}));
html = html.replace(/%PORTFOLIO_ASSET:([^%]+)%/g, (_, path) => {
  const [type, data] = bundleAssets[path];
  delete bundleAssets[path];
  return 'data:' + type + ';base64,' + data;
});
for (const path of referenced) {
  if (bundleAssets[path]) continue;
  const data = readFileSync(new URL(path.slice(1), dist)).toString('base64');
  bundleAssets[path] = [mime[extname(path)] ?? 'application/octet-stream', data];
}
let bootstrap = `<script>
window.portfolioOffline = (() => {
  const files = ${json(bundleAssets)};
  const docs = ${json(documents)};
  const known = new Map();
  const asset = path => {
    if (!files[path]) return path;
    if (!known.has(path)) {
      const [type,data] = files[path];
      const binary = Uint8Array.fromBase64 ? Uint8Array.fromBase64(data) : Uint8Array.from(atob(data), character => character.charCodeAt(0));
      known.set(path,URL.createObjectURL(new Blob([binary],{type})));
    }
    return known.get(path);
  };
  return {data:${json({'/portfolio-projects.json': projects, '/playground-items.json': designs})},asset,
    document:path => docs[path].replace(/%PORTFOLIO_ASSET:([^%]+)%/g, (_, assetPath) => asset(assetPath))};
})();
</script>
<script>${escapeScript(script)}</script>`;
html = html.replace('<!-- PORTFOLIO_SCRIPT -->', '').replace('</body>', () => bootstrap + '</body>');
writeFileSync(output,html);
