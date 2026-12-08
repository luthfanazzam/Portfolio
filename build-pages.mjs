import { cpSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, extname, resolve } from 'node:path';

const [directory = '_site', basePath = '/Portfolio'] = process.argv.slice(2);
if (!/^\/(?:[a-z\d._-]+\/)*[a-z\d._-]+\/?$/i.test(basePath)) {
  throw new Error('Provide a repository path such as /Portfolio.');
}
const base = basePath.replace(/\/$/, '');
const output = resolve(directory);
const revision = /^[a-f0-9]{40}$/i.test(process.env.GITHUB_SHA ?? '')
  ? process.env.GITHUB_SHA.slice(0, 12)
  : '';
const source = new URL('./dist/', import.meta.url);
cpSync(source, output, { recursive: true, force: false, errorOnExist: true });
const appScripts = new Set(['portfolio-desktop.js', 'portfolio-document.js', 'site-shell.js']);
const assetPath = /(["'`])(\/(?:assets|case-resources)\/)/g;
const routeLink = /(href=["'])(\/(?!\/)(?:(?:work|about|contact|playground)(?=\/|[?#"']))?)(?=[\/a-z?#"'])/g;
const prefix = (_, quote, path) => quote + base + path;

function rewrite(directoryPath) {
  for (const entry of readdirSync(directoryPath, { withFileTypes: true })) {
    const path = resolve(directoryPath, entry.name);
    if (entry.isDirectory()) {
      rewrite(path);
      continue;
    }
    const extension = extname(path);
    if (!['.html', '.css', '.js', '.mjs', '.json'].includes(extension)) continue;
    let content = readFileSync(path, 'utf8');
    if (extension === '.html') {
      content = content
        .replace(/<html(?=\s|>)/i, '<html data-portfolio-base="' + base + '"')
        .replace(/((?:href|src|poster)=["'])(\/(?!\/))/gi, prefix)
        .replace(/(srcset=["'])([^"']+)/gi, (_, attribute, list) =>
          attribute + list.replace(/(^|,\s*)(\/(?!\/))/g, prefix))
        .replace(/url\(\s*(["']?)(\/(?:assets|case-resources)\/)/g, (_, quote, path) =>
          'url(' + quote + base + path);
      if (revision) {
        content = content.replace(/((?:href|src)="\/[^"]*\.(?:css|m?js))"/g, '$1?v=' + revision + '"');
      }
    } else if (!appScripts.has(basename(path))) {
      content = content.replace(assetPath, prefix);
      if (extension === '.css') {
        content = content.replace(/(url\(\s*)(\/(?:assets|case-resources)\/)/g, prefix);
      } else if (extension === '.js' || extension === '.mjs') {
        content = content
          .replace(/(srcSet:\s*["'`][^"'`]+)(?=["'`])/g, (_, list) =>
            list.replace(/(,\s*)(\/assets\/)/g, prefix))
          .replace(/([`"'])([^`"']*\/assets\/[^`"'/]+\.mjs)\1/g, (match, quote, path) =>
            revision ? quote + path + '?v=' + revision + quote : match)
          .replace(routeLink, prefix)
          .replace(/(fetch\(["'])(\/(?:portfolio-projects|playground-items)\.json)/g, prefix);
      }
    }
    writeFileSync(path, content);
  }
}
rewrite(output);
