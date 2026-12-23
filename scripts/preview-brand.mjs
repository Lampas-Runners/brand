import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('../preview/', import.meta.url));
const icons = ['logo.svg','favicon.svg','app-180-v2.png','app-192-v2.png','app-512-v2.png','app-maskable-512-v2.png','og-lampas-runners.png'];
export function applyPreviewBrand({assetDir,pagesDir=assetDir,base='/',origin='',manifest='site.webmanifest'}) {
  if (!['/','/static/'].includes(base)) throw Error('Unsupported asset base');
  const route=base+'_lr-preview/';
  const output=join(assetDir,'_lr-preview');
  mkdirSync(output,{recursive:true});
  for (const icon of icons) copyFileSync(join(here,icon),join(output,icon));
  const manifestPath=join(assetDir,manifest);
  if (existsSync(manifestPath)) {
    const data=JSON.parse(readFileSync(manifestPath,'utf8'));
    for (const icon of data.icons ?? []) {
      const file=icon.src.split('/').pop().split('?')[0];
      if (!icons.includes(file)) throw Error('Unknown PWA icon: '+file);
      icon.src=route+file;
    }
    writeFileSync(manifestPath,JSON.stringify(data,null,2)+'\n');
  }
  function editHtml(dir) {
    for(const entry of readdirSync(dir,{withFileTypes:true})) {
      const path=join(dir,entry.name);
      if(entry.isDirectory()) { if(entry.name!=='_lr-preview')editHtml(path); continue; }
      if(!entry.name.endsWith('.html'))continue;
      let page=readFileSync(path,'utf8');
      if(!/<head(?:\s[^>]*)?>/i.test(page))continue;
      page=page.replace(/<link\b[^>]*\brel=["'](?:shortcut icon|icon)["'][^>]*>/gi,'')
        .replace(/<head(?:\s[^>]*)?>/i,head=>head+'<meta name="lr-preview-logo" content="'+route+'logo.svg"><link rel="icon" type="image/svg+xml" href="'+route+'favicon.svg">')
        .replace(/(?:https:\/\/[a-z.\-]+)?\/(?:static\/)?lampas-runners-logo\.svg(?:\?[^"']*)?/gi,route+'logo.svg')
        .replace(/\/(?:static\/)?app-180-v2\.png(?:\?[^"']*)?/gi,route+'app-180-v2.png')
        .replace(/(?:https:\/\/[a-z.\-]+)?\/og-lampas-runners\.png(?:\?[^"']*)?/gi,origin+route+'og-lampas-runners.png')
        .replace(/(\/site\.webmanifest|\/static\/site\.webmanifest)(?:\?[^"' ]*)?/gi,'$1?v=preview-logo-1');
      writeFileSync(path,page);
    }
  }
  editHtml(pagesDir);
}
if (process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]) {
  const [, , assetDir, pagesDir, base, origin] = process.argv;
  if (process.env.LR_PREVIEW_BUILD !== 'true') throw Error('Preview branding requires explicit UAT build flag');
  if (!assetDir) throw Error('Asset directory is required');
  applyPreviewBrand({assetDir,pagesDir:pagesDir||assetDir,base:base||'/',origin:origin||''});
}
