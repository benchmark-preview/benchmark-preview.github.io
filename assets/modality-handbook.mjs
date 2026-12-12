import { modalityGroups } from './modalities-v5.mjs';
import { modalitySlug, representations } from './modality-details.mjs';
import { figures } from './modality-figures.mjs';

const root = '/modalities/';
const entries = modalityGroups.flatMap(([group, groupZh, terms]) =>
  terms.map(([label, name, en, zh]) => ({ group, groupZh, label, name, en, zh, slug: modalitySlug(label) })));
const bySlug = Object.fromEntries(entries.map(item => [item.slug, item]));
const pathFor = item => root + item.slug + '/';

export function createModalityGuide(React, h, useLanguage, Link) {
  const link = (to, props, children) => h(Link, { to, ...props }, children);
  function Figure({ figure, zh, slug }) {
    const [failed, setFailed] = React.useState(false);
    const dialog = React.useRef(null);
    const caption = zh ? figure.zh : figure.en;
    const title = zh ? '图片来源与授权' : 'Image source and license';
    const showCredit = () => dialog.current.showModal();
    const stillFrame = slug === 'oct-volume' || slug === 'skeleton';
    return h(React.Fragment, null,
      h('figure', { className: 'md-figure' },
        failed
          ? h('p', { className: 'md-media-unavailable' }, zh ? '图片暂未加载。' : 'Image not loaded. ',
            h('button', { type: 'button', 'aria-haspopup': 'dialog', onClick: showCredit }, title))
          : h('button', { type: 'button', className: 'md-figure-trigger', 'aria-haspopup': 'dialog',
            'aria-label': caption + ' ' + title, title, onClick: showCredit },
            h('img', { src: figure.url, alt: caption, width: figure.width, height: figure.height,
              decoding: 'async', referrerPolicy: 'no-referrer', onError: () => setFailed(true) }))),
      h('dialog', { ref: dialog, className: 'md-image-license', 'aria-labelledby': 'modality-image-license-title' },
        h('h2', { id: 'modality-image-license-title' }, title),
        h('p', null, h('a', { href: figure.source }, figure.title), ' · ', figure.author),
        h('p', null, h('a', { href: figure.licenseUrl }, figure.license), ' · ',
          zh ? '转换为 WebP，按需缩放。' : 'Converted to WebP and resized where needed.',
          stillFrame ? (zh ? ' 取自动图的一帧。' : ' Still frame from an animation.') : ''),
        h('form', { method: 'dialog' },
          h('button', { type: 'submit', autoFocus: true }, zh ? '关闭' : 'Close')),
      ),
    );
  }
  return function ModalityGuide({ path = root }) {
    const { language } = useLanguage();
    const zh = language === 'zh';
    const tr = (en, cn) => zh ? cn : en;
    const nameOf = item => zh ? item.name : item.label;
    const [query, setQuery] = React.useState('');
    const [drawer, setDrawer] = React.useState(false);
    const slug = path.replace(/^\/modalities\/?/, '').replace(/\/$/, '');
    const item = bySlug[slug];
    const groups = modalityGroups.map(([en, cn]) => [en, cn, entries.filter(v => v.group === en)]);
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const visible = groups.map(([en, cn, terms]) => [en, cn, terms.filter(v =>
      words.every(w => [en, cn, v.label, v.name, v.en, v.zh].join(' ').toLowerCase().includes(w)))])
      .filter(([, , terms]) => terms.length);
    const count = visible.reduce((n, [, , terms]) => n + terms.length, 0);
    const i = item ? entries.indexOf(item) : -1;
    const closeDrawer = () => setDrawer(false);
    const navigate = (to, props, children) => link(to, { onClick: closeDrawer, ...props }, children);
    React.useEffect(() => {
      document.title = (item ? nameOf(item) : tr('Modality Guide', '模态手册')) + ' · MultiBench100';
      if (window.location.hash) {
        const el = document.getElementById(window.location.hash.slice(1));
        if (el) el.scrollIntoView();
      }
    }, [slug, language]);
    const sections = [
      ['definition', tr('Definition', '定义')],
      ['representation', tr('Typical representation', '典型数据形式')],
      ['example', tr('Visual example', '代表性配图')],
    ];
    return h('div', { className: 'modality-docs' },
      h('link', { rel: 'stylesheet', href: '/assets/modality-handbook.css?v=3', precedence: 'modality-guide' }),
      h('div', { className: 'md-layout' },
        h('button', { type: 'button', className: 'md-drawer', onClick: () => setDrawer(!drawer),
          'aria-controls': 'modality-sidebar', 'aria-expanded': drawer },
          h('span', { 'aria-hidden': true }, drawer ? '▾ ' : '▸ '), tr('Browse modalities', '浏览模态分类')),
        h('nav', { id: 'modality-sidebar', className: 'md-sidebar' + (drawer ? ' md-sidebar-open' : ''),
          'aria-label': tr('Modality navigation', '模态分类导航') },
          navigate(root, { className: 'md-sidebar-root', 'aria-current': !slug ? 'page' : undefined },
            tr('Modality Guide', '模态手册')),
          groups.map(([en, cn, terms]) => h('section', { key: en },
            h('h2', null, tr(en, cn)),
            h('ul', null, terms.map(v => h('li', { key: v.slug },
              navigate(pathFor(v), { 'aria-current': item === v ? 'page' : undefined }, nameOf(v))))))),
        ),
        h('main', { id: 'modality-main', className: 'md-content' },
          h('link', { rel: 'canonical', href: 'https://benchmark-preview.github.io' + (item ? pathFor(item) : root) }),
          item
            ? h(React.Fragment, { key: slug },
              h('div', { className: 'md-crumb' }, navigate(root, {}, tr('Modalities', '模态')), ' / ', tr(item.group, item.groupZh)),
              h('h1', { 'data-modality': item.label }, nameOf(item)),
              zh && h('code', { className: 'md-term', lang: 'en' }, item.label),
              h('section', { id: 'definition' },
                h('h2', null, sections[0][1]), h('p', null, tr(item.en, item.zh))),
              h('section', { id: 'representation' },
                h('h2', null, sections[1][1]),
                h('p', null, representations[slug][zh ? 1 : 0])),
              h('section', { id: 'example' },
                h('h2', null, sections[2][1]),
                h(Figure, { figure: figures[slug], zh, slug, key: slug })),
              h('nav', { className: 'md-pagination', 'aria-label': tr('Previous and next modality', '上一种与下一种模态') },
                i > 0 ? navigate(pathFor(entries[i-1]), { className: 'md-prev' }, [
                  h('span', { key: 'label' }, tr('← Previous', '← 上一种')),
                  h('strong', { key: 'name' }, nameOf(entries[i-1]))]) : h('span'),
                i < entries.length-1 && navigate(pathFor(entries[i+1]), { className: 'md-next' }, [
                  h('span', { key: 'label' }, tr('Next →', '下一种 →')),
                  h('strong', { key: 'name' }, nameOf(entries[i+1]))])),
              )
            : slug
            ? h(React.Fragment, null, h('h1', null, tr('Modality not found', '未找到这个模态')),
              navigate(root, {}, tr('Back to the modality guide', '返回模态手册')))
            : h(React.Fragment, null,
              h('h1', null, tr('Modality Guide', '模态手册')),
              h('p', { className: 'md-lead' },
                tr('38 input modalities across eight groups. Open a term for its definition, typical representation, and an illustrated example.',
                  '8 类 38 种输入模态。点开任一条目，查看定义、典型数据形式和代表性配图。')),
              h('div', { className: 'md-search', role: 'search', 'aria-label': tr('Search modalities', '搜索模态') },
                h('label', { htmlFor: 'modality-search' }, tr('Search modalities', '搜索模态')),
                h('input', { type: 'search', id: 'modality-search', value: query,
                  onChange: e => setQuery(e.target.value), placeholder: tr('e.g. spectrum, speech, RGB', '例如：光谱、语音、RGB') }),
                h('p', { role: 'status' }, tr(`Showing ${count} of ${entries.length} modalities`, `显示 ${count} / ${entries.length} 种模态`))),
              !count && h('p', null, tr('No results. Try another keyword.', '没有匹配的模态，试试其他关键词。')),
              visible.map(([en, cn, terms]) => h('section', { key: en, id: 'group-' + modalitySlug(en), className: 'md-group' },
                h('h2', null, tr(en, cn)), h('ul', null, terms.map(v => h('li', { key: v.slug, 'data-modality': v.label },
                  navigate(pathFor(v), {}, nameOf(v)), zh && h('span', { lang: 'en' }, v.label)))))),
          ),
        ),
        item && h('nav', { className: 'md-toc', 'aria-label': tr('On this page', '本页目录') },
          h('h2', null, tr('On this page', '本页目录')),
          h('ul', null, sections.map(([id, label]) => h('li', { key: id }, h('a', { href: '#' + id }, label))))),
      ),
    );
  };
}
