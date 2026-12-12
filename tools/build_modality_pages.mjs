import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { modalityGroups } from '../assets/modalities-v5.mjs';
import { modalitySlug } from '../assets/modality-details.mjs';
const check = process.argv.includes('--check');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const escape = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shell = fs.readFileSync(path.join(repo, 'index.html'), 'utf8').replace('catalog-shell-v5.js?v=2', 'catalog-shell-v5.js?v=4');
const pages = [['', 'Modality Guide', 'Definitions, data formats, and illustrated examples for all 38 MultiBench100 modalities.'],
  ...modalityGroups.flatMap(([, , terms]) => terms.map(([label,, en]) => [modalitySlug(label), label, en]))];
for (const [slug, title, description] of pages) {
  const folder = path.join(repo, 'modalities', slug);
  const file = path.join(folder, 'index.html');
  const html = shell.replace(/<title>[^<]*<\/title>/, '<title>'+escape(title)+' · MultiBench100</title>')
    .replace(/(<meta name="description" content=")[^"]*"/, (_, a) => a+escape(description)+'"');
  if (check) {
    if (!fs.existsSync(file) || fs.readFileSync(file,'utf8') !== html) throw new Error('Stale page: '+slug);
  } else {
    fs.mkdirSync(folder,{recursive:true});
    fs.writeFileSync(file,html);
  }
}
console.log(pages.length + ' static modality routes ' + (check ? 'verified' : 'generated'));
