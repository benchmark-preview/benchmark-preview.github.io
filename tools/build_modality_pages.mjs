import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { modalityGroups } from '../assets/modalities-v5.mjs';
import { modalitySlug } from '../assets/modality-details.mjs';
const check = process.argv.includes('--check');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const escape = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shell = fs.readFileSync(path.join(repo, 'index.html'), 'utf8');
const pages = [['', 'Modality Guide', 'The canonical input modality vocabulary and related MultiBench100 datasets.'],
  ...modalityGroups.flatMap(([, , terms]) => terms.map(([label,, en]) => [modalitySlug(label), label, en]))];
const redirects = new Map([
  ['time-series', 'general-time-series'],
  ['earth-climate-time-series', 'general-time-series'],
  ['general-audio', 'non-speech-audio'],
  ['neural-signal', ''],
  ['meg', ''],
  ['spectrum', 'spectral-signal'],
  ['skeleton', 'skeletal-motion'],
  ['light-curve', 'astronomical-light-curve'],
]);
const slugs = new Set(pages.map(([slug]) => slug));
for (const [alias, target] of redirects) {
  if (!slugs.has(target) || slugs.has(alias)) throw new Error('Invalid modality redirect: ' + alias);
}
for (const [slug, title, description] of [...pages, ...[...redirects.keys()].map(slug => [slug])]) {
  const folder = path.join(repo, 'modalities', slug);
  const file = path.join(folder, 'index.html');
  const target = redirects.get(slug);
  const destination = target ? '/modalities/' + target + '/' : '/modalities/';
  const html = target !== undefined
    ? '<!doctype html><meta charset="UTF-8"><meta http-equiv="refresh" content="0; url=' + destination +
      '"><link rel="canonical" href="https://benchmark-preview.github.io' + destination +
      '"><title>Modality Guide</title><a href="' + destination + '">Open the current modality page</a>\n'
    : shell.replace(/<title>[^<]*<\/title>/, '<title>'+escape(title)+' · MultiBench100</title>')
    .replace(/(<meta name="description" content=")[^"]*"/, (_, a) => a+escape(description)+'"');
  if (check) {
    if (!fs.existsSync(file) || fs.readFileSync(file,'utf8') !== html) throw new Error('Stale page: '+slug);
  } else {
    fs.mkdirSync(folder,{recursive:true});
    fs.writeFileSync(file,html);
  }
}
if (check) {

  const directory = path.join(repo, 'modalities');
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && !slugs.has(entry.name) && !redirects.has(entry.name) && fs.existsSync(path.join(directory, entry.name, 'index.html'))) {
      throw new Error('Obsolete modality page: ' + entry.name);
    }
  }
}
console.log(pages.length + ' static modality routes ' + (check ? 'verified' : 'generated'));
