import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','public','masterclasses');
const snippet='<link rel="stylesheet" href="/site-chrome.css">\n<script type="module" src="/site-chrome-loader.mjs"></script>\n';
function walk(dir){let count=0;for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
 const p=path.join(dir,entry.name);if(entry.isDirectory()){count+=walk(p);continue;}
 if(!entry.isFile()||!entry.name.toLowerCase().endsWith('.html')||path.relative(root,p).replaceAll('\\','/')==='pdfs/evolution-of-ai.html')continue;
 const s=fs.readFileSync(p,'utf8');if(!/<\/head\s*>/i.test(s)||!/<body\b/i.test(s)||s.includes('/site-chrome-loader.mjs'))continue;
 const eol=s.includes('\r\n')?'\r\n':'\n';fs.writeFileSync(p,s.replace(/<\/head\s*>/i,match=>snippet.replaceAll('\n',eol)+match));count++;
}return count;}
console.log(`Shared MasterClass contact/footer: ${walk(root)} HTML files updated (chrome references only).`);
