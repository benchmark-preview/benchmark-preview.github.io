/* BigCloneBench data stays on the upstream Hugging Face Dataset Viewer. */
(() => {
  const root = document.getElementById('root');
  if (!root) return;
  const dataset = 'https://huggingface.co/datasets/google/code_x_glue_cc_clone_detection_big_clone_bench';
  const el = (tag, value) => {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    return node;
  };
  function render() {
    if (location.pathname.replace(/\/$/, '') !== '/datasets/bigclonebench') return;
    const note = [...root.querySelectorAll('main p.detail-note')].find(p =>
      /^(此页不转载真实样本|No original samples are redistributed here)/.test(p.textContent));
    if (!note) return;
    const zh = document.documentElement.lang.startsWith('zh');
    const section = note.parentElement;
    const existing = section.querySelector('[data-bcb-preview]');
    if (existing?.dataset.language === String(zh)) return;
    const firstFrame = existing?.querySelector('iframe');
    const panel = el('div');
    panel.dataset.bcbPreview = '';
    panel.dataset.language = String(zh);
    const tip = el('p', zh
      ? '下面是发布方的原始代码对。查看 func1 和 func2 两段 Java 函数，label 是克隆标签。这不是 AppleBench 重新划分后的集合。'
      : 'Browse upstream code pairs. func1 and func2 are the Java functions; label marks clone pairs. The viewer uses the upstream splits, not the AppleBench split.');
    tip.className = 'detail-note';
    const link = el('a', zh ? '在 Hugging Face 打开原始样本 ↗' : 'Open upstream samples on Hugging Face ↗');
    link.href = dataset + '/viewer';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'detail-link';
    const frame = firstFrame || el('iframe');
    frame.title = zh ? 'BigCloneBench 原始样本浏览器' : 'BigCloneBench upstream sample viewer';
    frame.referrerPolicy = 'no-referrer';
    frame.loading = 'lazy';
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups');
    if (!firstFrame) frame.src = dataset + '/embed/viewer';
    frame.style.cssText = 'width:100%;height:clamp(390px,68vh,570px);border:1px solid #dce3ee;border-radius:8px;display:block;margin:12px 0 16px;';
    const fallback = el('details');
    const summary = el('summary', zh
      ? '外部预览加载不出来？展开格式示例（非原始数据）'
      : 'Viewer unavailable? Expand a format example (not source data)');
    summary.style.cursor = 'pointer';
    const pre = el('pre', (zh ? '// 手写示意，不是发布方的样本\n' : '// Handwritten illustration, not an upstream sample\n') +
      'func1: int twice(int n) { return n * 2; }\nfunc2: int doubleValue(int x) { return x + x; }\nlabel: true');
    pre.className = 'real-text';
    fallback.append(summary, pre);
    panel.append(tip, link, frame, fallback);
    note.hidden = true;
    if (existing) existing.replaceWith(panel);
    else note.after(panel);
  }
  const update = () => queueMicrotask(render);
  new MutationObserver(update).observe(root, {childList:true,subtree:true,characterData:true});
  new MutationObserver(update).observe(document.documentElement, {attributes:true,attributeFilter:['lang']});
  window.addEventListener('popstate', update);
  render();
})();
