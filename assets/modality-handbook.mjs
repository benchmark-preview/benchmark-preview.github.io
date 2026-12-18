import {illustration} from './atlas.mjs?v=22';
import {readings, examples, methods} from './reading-zh.mjs?v=22';
import { notes } from './field-notes.mjs?v=22';
import { guideCatalog } from './guide-catalog.mjs?v=19';
import { modalityGroups } from './modalities-v5.mjs?v=22';
import { modalitySlug } from './modality-details.mjs';
import { articles } from './modality-articles.mjs?v=22';
import { renderDiagram } from './modality-diagrams.mjs?v=22';
import { figures, plates } from './modality-figures.mjs?v=21';

const root = '/modalities/';
const entries = modalityGroups.flatMap(([group, groupZh, terms]) =>
  terms.map(([label, name, en, zh]) => ({ group, groupZh, label, name, en, zh, slug: modalitySlug(label) })));
const bySlug = Object.fromEntries(entries.map(item => [item.slug, item]));
const pathFor = item => root + item.slug + '/';

// Focus the preview without changing the source file linked from the image.
const previews = {
  text:[1.55,35], 'text-2':[1.25,100], 'sar-image':[1.25,48],
  'earth-climate-time-series':[1.25,65], 'neural-signal':[1.2,60],
  attributes:[1.35,10], 'attributes-1':[1.35,12],
  'elevation-raster-dem-2':[1.45,50],
  'hyperspectral-image-1':[1,42], 'multispectral-image-2':[1.35,42],
  'sar-image-4':[1.25,82], 'infrared-image-2':[1.25,50], 'neural-signal-2':[1.25,0],
  'smiles-1':[1,45], 'charge-density-field':[1,50],
  'visual-event-stream':[1,'contain'], smiles:[1,'contain'],
  'crystal-structure':[1,'contain'], 'radio-astronomical-image':[1,'contain'],
  'radio-astronomical-image-1':[1,'contain']
}
// Vertical panel boundaries in the original source, including each panel's labels.
const panels = {
  'oct-volume-4': [0, .625, 1],
  'elevation-raster-dem': [0, .329, .66, 1]
}

export function createModalityGuide(React, h, useLanguage, Link, index) {
  const catalog = guideCatalog(index);
  const link = (to, props, children) => h(Link, { to, ...props }, children);
  function GuideBody({slug,zh,id,index}) {
    const [example,setExample]=React.useState(null)
    const ref=React.useRef(null)
    const demo=zh && (slug==='speech'||slug==='rgb-image')
    React.useEffect(()=>{
      if(!demo) return
      let current=true
      const module=slug==='speech'?import('./speech-example.mjs?v=15'):import('./rgb-image-example.mjs?v=21')
      module.then(value=>{if(current)setExample(value)})
      return ()=>{current=false}
    },[demo,slug])
    React.useEffect(()=>{
      if(demo && index===0 && example?.activate){
        const root=ref.current.closest('main')
        const ready=()=>root.querySelector('#coords') && root.querySelector('#bird')
        if(ready()){example.activate(root);return}
        const observer=new MutationObserver(()=>{if(ready()){observer.disconnect();example.activate(root)}})
        observer.observe(root,{subtree:true,childList:true})
        return ()=>observer.disconnect()
      }
    },[example,demo,index])
    if(demo && example) return h('section',{className:'guide-example',ref,dangerouslySetInnerHTML:{__html:example.sections[index]}})
    if(demo)return null
    const t=(e,c)=>zh?c:e
    const data=articles[slug], n=notes[slug], pic=figures[slug]
    const fragment=(...kids)=>h(React.Fragment,null,...kids)
    const p=value=>h('p',null,value)
    const extra=zh && readings[slug] ? p(readings[slug][index]) : null
    const label=bySlug[slug].label
    const preview=(f,alt,linked=true)=>{
      const key=f.url.split('/').pop().split('.')[0]
      const focus=previews[key], cuts=panels[key]
      const image={src:f.url,alt,width:f.width,height:f.height}
      if(cuts){
        const ratio=key==='oct-volume-4'?696/800:534/800
        return h('a',{key,href:f.url,className:'md-panels'},...cuts.slice(1).map((end,i)=>{
          const height=end-cuts[i]
          return h('img',{...image,key:i,alt:i?'':alt,style:{
            aspectRatio:ratio/height,objectPosition:'50% '+(cuts[i]/(1-height)*100)+'%'
          }})
        }))
      }
      if(focus){
        const [ratio,position]=focus
        image.className='md-preview'
        image.style={'--preview-ratio':ratio,aspectRatio:ratio,objectFit:position==='contain'?'contain':'cover',
          objectPosition:position==='contain'?'center':'50% '+position+'%',
          background:key==='crystal-structure'||key.startsWith('radio-astronomical-image')?'black':'white'}
      }
      if(!linked&&!focus)return h('img',{...image,key:f.url})
      return h('a',{key:f.url,href:f.url,className:'md-original'},h('img',image))
    }
    const draw=()=>{
      if(slug==='radio-astronomical-image'&&index===1)return null
      const plate=plates[slug+'/'+index]
      if(!plate && ['ecg','emg','eog','fnirs','eeg','inertial-signal','general-time-series'].includes(slug))
        return renderDiagram(h,data.diagram,zh,index>=2,slug)
      if(!plate)return illustration(h,slug,index,zh)
      const title=t(plate.en,plate.zh)
      const images=plate.photos.map(f=>preview(f,plate.photos.length>1?f.title:title))
      return h('figure',{className:'md-figure'},
        h('div',{style:{display:'flex',justifyContent:'center',gap:12}},...images),
        h('figcaption',null,title))
    }
    const diagram=(a,b,usage=false)=>slug!=='rgb-image'?draw():renderDiagram(h,{...data.diagram,labels:[a,b,b,a,b,b]},zh,usage,slug)
    if(index===0){
      if (!pic && slug !== 'multispectral-image') {
        return fragment(p(data.overview[+zh]),extra,renderDiagram(h,data.diagram,zh,false,slug))
      }
      const photos=slug==='multispectral-image'?[figures.nir,figures.swir]:[pic]
      if(slug==='radio-astronomical-image'){
        const companion=plates[slug+'/1']
        photos.push({...companion.photos[0],zh:companion.zh,en:companion.en})
      }
      const pictures=photos.map(f=>preview(f,t(f.en,f.zh)))
      return fragment(p(data.overview[+zh]),p(n[+!zh]),extra,
        h('figure',{className:'md-figure'},photos.length===1?pictures[0]:h('div',{className:slug==='multispectral-image'?'landsat':'md-pair'},...pictures),
          h('figcaption',null,photos.map(f=>t(f.en,f.zh)).join(' / '))))
    }
    if(index===1 && zh && examples[slug]){
      return fragment(p(data[id][1]),extra,draw(),...examples[slug].map(p))
    }
    if(index<3) return fragment(p(data[id][+zh]),extra,slug!=='rgb-image'?draw():renderDiagram(h,data.diagram,zh,index===2,slug))
    const rep=data.diagram.labels[zh?4:1]
    if(index===3 && methods[slug]){
      const [href, principle, implementation, interpretation, english]=methods[slug]
      const paragraph=text=>{
        const parts=text.split(/\[([^\]]+)\]/)
        if(parts.length===1) return p(text)
        return h('p',null,parts[0],h('a',{href},parts[1]),parts[2])
      }
      return zh
        ? fragment(paragraph(principle),paragraph(implementation),draw(),paragraph(interpretation))
        : fragment(paragraph(english),draw())
    }
    if(index===3) return fragment(p(n[zh?4:5]),diagram(rep,n[zh?2:3]))
    const rows=catalog.filter(row=>row[2].includes(label))
    if(!rows.length){
      const pair={
        'multispectral-image':['EuroSAT','https://github.com/phelber/EuroSAT','Compare the full Sentinel-2 bands with the RGB subset. Only the former preserves the extra wavelengths.','以 EuroSAT 为例，同一任务提供 RGB 版和保留多波段的版本。若想比较近红外带来的信息，需要使用后者。','Land cover','地表覆盖'],
        'charge-density-field':['Materials Project','https://docs.materialsproject.org/','A crystal entry gives the lattice and atoms. To inspect density, look for a separate volumetric charge-density grid.','以 Materials Project 为例，晶体结构条目给出晶格和原子位置。要查看电子在空间中的分布，还需查找单独的电荷密度网格。','Crystal cell','晶胞'],
      }[slug]
      const empty = t('No current benchmark task lists this modality as an input.', '当前没有评测任务使用此模态。')
      return pair
        ? fragment(extra, p(empty), p(t(pair[2],pair[3])), diagram(rep,t(pair[4],pair[5])),
          h('a',{href:pair[1]},pair[0]))
        : fragment(extra, p(empty))
    }
    const partners=entries.map(e=>[zh?e.name:e.label,rows.filter(r=>r[2].includes(e.label)&&e.label!==label).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,5)
    return fragment(extra,p(t(rows.length+' of the '+catalog.length+' datasets list '+label+' as an input. Each dataset is counted once across tasks.','在 '+catalog.length+' 个数据集中，有 '+rows.length+' 个把'+bySlug[slug].name+'列为任务输入。同一数据集有多个任务，也只计一次。')),
      slug!=='rgb-image'?draw():partners.length?h('figure',{className:'md-figure md-schematic'},
        h('svg',{viewBox:'0 0 510 '+(partners.length*38+20),role:'img','aria-label':partners.map(x=>x.join(' ')).join(', ')},partners.map(([name,num],i)=>h('g',{key:name,transform:'translate(0 '+(i*38+12)+')'},
          h('text',{x:182,y:21,textAnchor:'end',fontSize:name.length>22?11:14,fill:'var(--md-fg)'},name),
          h('rect',{x:194,y:6,width:270*num/partners[0][1],height:17,rx:3,fill:'var(--md-accent)'}),
          h('text',{x:202+270*num/partners[0][1],y:21,fontSize:14,fill:'var(--md-fg)'},num)))),
        h('figcaption',null,t('Other inputs listed in the same datasets, up to five. A dataset can contribute to several bars.','同一数据集还列出的其他模态，最多展示五种。一个数据集可出现在多根柱中。'))):diagram(rep,rows[0][1]),
      h('table',null,h('thead',null,h('tr',null,h('th',null,t('Dataset','数据集')),h('th',null,t('Other inputs','其他输入模态')))),
        h('tbody',null,rows.map(([key,name,terms,datasets])=>h('tr',{key},
          h('td',null,datasets.length===1 ? link('/datasets/'+datasets[0].id+'/',{},name) :
            h(React.Fragment,null,name,h('ul',null,datasets.map(dataset=>
              h('li',{key:dataset.id},link('/datasets/'+dataset.id+'/',{},dataset.name)))))),
          h('td',null,entries.filter(e=>e.label!==label&&terms.includes(e.label)).map(e=>zh?e.name:e.label).join(zh?'、':', ')||'—'))))))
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
        const anchor = window.location.hash.slice(1);
        const el = document.getElementById(({definition:'overview', example:'overview'})[anchor] ?? anchor);
        if (el) el.scrollIntoView();
      }
    }, [slug, language]);
    const sections = [
      ['overview', tr('1. Overview', '1. 概述')],
      ['representation', tr('2. Representation', '2. 数据表示')],
      ['applications', tr('3. Applications', '3. 应用')],
      ['extraction', tr('4. Feature extraction', '4. 特征提取')],
      ['datasets', tr('5. Related datasets', '5. 相关数据集')],
    ];
    return h('div', { className: 'modality-docs' },
      h('link', { rel: 'stylesheet', href: '/assets/modality-handbook.css?v=14', precedence: 'modality-guide' }),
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
        h('main', { id: 'modality-main', className: 'md-content', 'data-modality':slug },
          h('link', { rel: 'canonical', href: 'https://benchmark-preview.github.io' + (item ? pathFor(item) : root) }),
          item
            ? h(React.Fragment, { key: slug },
              h('h1', { 'data-modality': item.label }, nameOf(item)),
              sections.map(([id, label]) => h('section', { id, key: id, className: 'md-article-section' },
                h('h2', null, label),
                h(GuideBody,{slug,zh,id,index:sections.findIndex(s=>s[0]===id),key:slug+language}))),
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
              h('div', { className: 'md-search', role: 'search', 'aria-label': tr('Search modalities', '搜索模态') },
                h('label', { htmlFor: 'modality-search' }, tr('Search modalities', '搜索模态')),
                h('input', { type: 'search', id: 'modality-search', value: query,
                  onChange: e => setQuery(e.target.value), placeholder: tr('e.g. spectrum, speech, RGB', '例如：光谱、语音、RGB') }),
                h('p', { role: 'status' }, tr(`Showing ${count} of ${entries.length} modalities`, `显示 ${count} / ${entries.length} 种模态`))),
              !count && h('p', null, tr('No results. Try another keyword.', '没有匹配的模态，试试其他关键词。')),
              visible.map(([en, cn, terms]) => h('section', { key: en, id: 'group-' + modalitySlug(en), className: 'md-group' },
                h('h2', null, tr(en, cn)),
                  en === 'Sequential Signal' && h('p', null, tr(
                    'Signal values follow an ordered axis. Waveforms and sensor readings usually follow time. Spectral signals follow physical coordinates such as wavelength or mass-to-charge ratio.',
                    '信号值沿有序坐标排列。波形和传感器读数通常按时间排列，谱信号沿波长或质荷比等物理坐标排列。')),
                  h('ul', null, terms.map(v => h('li', { key: v.slug, 'data-modality': v.label },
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
