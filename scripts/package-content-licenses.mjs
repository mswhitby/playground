#!/usr/bin/env node
// Package one offline, same-site license page from student-safe external catalogs.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const escape=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function safeUrl(value){
  try { const url=new URL(value); return url.protocol==='https:'&&!url.username&&!url.password?url.href:null; }
  catch {return null;}
}
export function renderContentLicenses(catalogs){
  const groups=new Map(),ids=new Set();
  for(const catalog of catalogs){
    if(catalog?.schemaVersion!==1||!Array.isArray(catalog.activities))throw Error('Invalid external practice catalog');
    for(const activity of catalog.activities){
      const source=activity?.source;
      if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(activity?.id||'')||ids.has(activity.id)||
         typeof activity.title!=='string'||typeof source?.provider!=='string'||
         typeof source.license!=='string'||!source.license.trim()||
         typeof source.licenseText!=='string'||!source.licenseText.trim()||!safeUrl(source.url))
        throw Error('Invalid or duplicate public license metadata: '+activity?.id);
      ids.add(activity.id);
      const repository=safeUrl(source.repository),revision=String(source.revision||'');
      const key=JSON.stringify([source.provider,repository,revision,source.license,source.licenseText]);
      if(!groups.has(key))groups.set(key,{provider:source.provider,repository,revision,license:source.license,text:source.licenseText,activities:[]});
      groups.get(key).activities.push({id:activity.id,title:activity.title,url:safeUrl(source.url)});
    }
  }
  if(!groups.size)throw Error('No license notices found');
  const entries=[...groups.values()].map(group=>
    '<section class="notice" aria-label="'+escape(group.provider+' '+group.license)+'">'+
    group.activities.map(a=>'<span class="anchor" id="'+escape(a.id)+'"></span>').join('')+
    '<h2>'+escape(group.provider)+' — '+escape(group.license)+'</h2>'+
    (group.repository?'<p>Source repository: <a href="'+escape(group.repository)+'">'+escape(group.repository)+'</a></p>':'')+
    (group.revision?'<p class="revision">Source revision: <code>'+escape(group.revision)+'</code></p>':'')+
    '<h3>Copyright and license</h3><pre>'+escape(group.text)+'</pre>'+
    '<h3>Included activities</h3><ul>'+group.activities.map(a=>'<li><a href="'+escape(a.url)+'">'+escape(a.title)+'</a></li>').join('')+'</ul></section>'
  ).join('\n');
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
    '<meta name="color-scheme" content="light dark"><title>Third-party content licenses | Ms. Whitby\'s Playground</title>'+
    '<style>body{font:16px/1.6 system-ui,sans-serif;margin:0;background:#fafafa;color:#222}main{max-width:800px;padding:24px;margin:0 auto}h1{line-height:1.2;font-size:2rem}h2{margin-top:0}a{color:#1559b0}section{position:relative;margin:24px 0;padding:24px;border:1px solid #ddd;border-radius:12px;background:white}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.65 ui-monospace,monospace;background:#f3f4f6;padding:18px;border-radius:8px}code{overflow-wrap:anywhere}.revision{font-size:.9rem}.anchor{display:block;scroll-margin-top:16px}@media(prefers-color-scheme:dark){body{background:#101014;color:#e5e7eb}section{background:#19191f;border-color:#34343b}pre{background:#111115}a{color:#9cc7ff}}@media(max-width:480px){main{padding:16px}section{padding:16px}}</style></head>'+
    '<body><main><a href="./">Back to the Playground</a><h1>Third-party content licenses</h1><p>Open-source instructional material is credited here. Each notice below includes the full copyright and license text for the original source.</p>'+entries+'</main></body></html>\n';
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const [output,...inputs]=process.argv.slice(2);
  if(!output||!inputs.length)throw Error('Usage: package-content-licenses.mjs OUTPUT_HTML CATALOG_JSON [CATALOG_JSON ...]');
  const html=renderContentLicenses(inputs.map(input=>JSON.parse(readFileSync(input,'utf8'))));
  mkdirSync(dirname(resolve(output)),{recursive:true});
  writeFileSync(output,html);
  console.log('Packaged central third-party content license notices.');
}
