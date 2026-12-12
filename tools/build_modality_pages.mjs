import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { modalityGroups } from '../assets/modalities-v5.mjs';
import { modalitySlug } from '../assets/modality-details.mjs';
import { figures } from '../assets/modality-figures.mjs';
const check = process.argv.includes('--check');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const escape = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shell = fs.readFileSync(path.join(repo, 'index.html'), 'utf8').replace('catalog-shell-v5.js?v=2', 'catalog-shell-v5.js?v=3');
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

const credits = modalityGroups.flatMap(([, , terms]) => terms.map(([label, name]) => {
  const slug = modalitySlug(label);
  const figure = figures[slug];
  if (!figure?.source || !figure.author || !figure.license || !figure.licenseUrl) {
    throw new Error('Incomplete image credit: ' + slug);
  }
  const change = ['oct-volume', 'skeleton'].includes(slug)
    ? ' · 动图截帧 / Still frame from an animation' : '';
  return `    <li id="${slug}"><a href="/modalities/${slug}/">${escape(name)} / <span lang="en">${escape(label)}</span></a>
      <div><a href="${escape(figure.source)}">${escape(figure.title)}</a> · ${escape(figure.author)} · <a href="${escape(figure.licenseUrl)}">${escape(figure.license)}</a>${change}</div></li>`;
})).join('\n');
const creditFolder = path.join(repo, 'modalities', 'image-credits');
const creditFile = path.join(creditFolder, 'index.html');
const creditHtml = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>图片来源与授权 / Image credits · MultiBench100</title>
  <link rel="canonical" href="https://benchmark-preview.github.io/modalities/image-credits/">
  <link rel="stylesheet" href="/assets/modality-handbook.css">
  <style>
    body {margin:0}
    .image-credits {min-height:100vh}
    .image-credits main {max-width:48rem;margin:auto;padding:2rem 1.25rem 4rem}
    .image-credits h1 {margin-top:1rem}
    .image-credits ul {padding:0;list-style:none}
    .image-credits li {border-top:1px solid var(--md-line);padding:.8rem .5rem;scroll-margin-top:.5rem}
    .image-credits li:target {background:var(--md-tint)}
    .image-credits li div {color:var(--md-muted);font-size:.9rem}
  </style>
</head>
<body class="modality-docs image-credits">
  <main class="md-content">
    <a href="/modalities/">← 模态手册 / Modality Guide</a>
    <h1>图片来源与授权 <span lang="en">/ Image credits</span></h1>
    <p>站内配图为网页用 WebP 版本，按需缩放；另行改动见对应条目。<br><span lang="en">Images are converted to WebP and resized where needed. Additional modifications are noted below.</span></p>
    <ul>
${credits}
    </ul>
  </main>
</body>
</html>
`;
if (check) {
  if (!fs.existsSync(creditFile) || fs.readFileSync(creditFile, 'utf8') !== creditHtml) throw new Error('Stale image credits');
} else {
  fs.mkdirSync(creditFolder, {recursive:true});
  fs.writeFileSync(creditFile, creditHtml);
}
console.log('38 image credits ' + (check ? 'verified' : 'generated'));
