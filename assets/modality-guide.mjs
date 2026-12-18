import { modalityGroups } from './modalities-v5.mjs';

export function createModalityGuide(React, h, useLanguage) {
  return function ModalityGuide() {
    const { language } = useLanguage();
    const zh = language === 'zh';
    const [query, setQuery] = React.useState('');
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const groups = modalityGroups.map(([en, cn, rows]) => [
      en, cn, rows.filter(row => {
        const searchText = [en, cn, ...row].join(' ').toLowerCase();
        return words.every(word => searchText.includes(word));
      }),
    ]).filter(([, , rows]) => rows.length);
    const count = groups.reduce((n, [, , rows]) => n + rows.length, 0);
    const total = modalityGroups.reduce((n, [, , rows]) => n + rows.length, 0);

    return h('main', { className: 'container simple-page modality-guide' },
      h('link', { rel: 'stylesheet', href: '/assets/modality-guide.css', precedence: 'modality-guide' }),
      h('header', { className: 'modality-guide-intro' },
        h('span', { className: 'modality-guide-tag' }, zh ? '模态分类 · v5' : 'Modality taxonomy · v5'),
        h('h1', null, zh ? '模态介绍' : 'Modality Guide'),
        h('p', null, zh
          ? `查阅 MultiBench100 的 ${modalityGroups.length} 类 ${total} 种输入模态。英文名称是数据集配置使用的规范名。`
          : `Explore the ${total} input modalities in ${modalityGroups.length} groups. The English labels are the canonical names used in dataset configurations.`),
      ),
      h('div', { className: 'modality-guide-controls', role: 'search', 'aria-label': zh ? '搜索模态' : 'Search modalities' },
        h('label', { htmlFor: 'modality-search' }, zh ? '搜索模态' : 'Search modalities'),
        h('input', { type: 'search', id: 'modality-search', value: query,
          placeholder: zh ? '例如：光谱、语音、RGB' : 'e.g. spectrum, speech, RGB',
          onChange: e => setQuery(e.target.value) }),
        h('p', { className: 'modality-guide-count', role: 'status' },
          zh ? `显示 ${count} / ${total} 种模态` : `Showing ${count} of ${total} modalities`),
      ),
      !groups.length && h('p', { className: 'modality-guide-empty' },
        zh ? '没有匹配的模态，试试其他关键词。' : 'No matching modalities. Try another keyword.'),
      groups.map(([en, cn, rows]) => {
        const id = 'group-' + en.toLowerCase().replaceAll(' ', '-');
        return h('section', { key: id, className: 'modality-guide-group', 'aria-labelledby': id },
          h('h2', { id }, zh ? cn : en,
            h('span', { className: 'modality-guide-group-count' }, String(rows.length))),
          h('div', { className: 'modality-guide-grid' }, rows.map(([label, name, definition, description]) =>
            h('article', { key: label, 'data-modality': label, className: 'modality-guide-card' },
              h('h3', null, zh ? name : label),
              zh && h('div', { className: 'modality-guide-label', lang: 'en' }, label),
              h('p', null, zh ? description : definition),
            ))),
        );
      }),
    );
  };
}
