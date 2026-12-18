// Illustrative, not measured, data. Draw the representation and its use in the
// same theme as the handbook, without requesting external diagrams or fonts.
export function renderDiagram(h, { shape, labels }, zh, usage, slug) {
  const [source, representation, purpose] = labels.slice(zh ? 3 : 0, zh ? 6 : 3);
  const s = (tag, props, ...children) => h(tag, props, ...children);
  const rect = (x, y, width, height, fill = 'var(--md-tint)', stroke = 'none', rx = 3) =>
    s('rect', {x,y,width,height,rx,fill,stroke});
  const line = (x1,y1,x2,y2,stroke='var(--md-accent)',strokeWidth=2) =>
    s('line',{x1,y1,x2,y2,stroke,strokeWidth,strokeLinecap:'round'});
  const text = (x,y,label,size=17) => s('text',{x,y,textAnchor:'middle',fontSize:size,fontWeight:500,fill:'var(--md-fg)'}, label);
  const circle = (cx,cy,r,fill='var(--md-accent)') => s('circle',{cx,cy,r,fill});
  const poly = (points,fill='none',stroke='var(--md-accent)') =>
    s('polyline',{points,fill,stroke,strokeLinejoin:'round',strokeLinecap:'round',strokeWidth:2.3});
  const accent='var(--md-accent)', tint='var(--md-tint)', edge='var(--md-line)';
  const mint='#258376', ochre='#ce7741', blue='#437fbd';
  const seed=[...slug].reduce((x,c)=>x+c.charCodeAt(0),0);
  const grid = (kind) => Array.from({length:28},(_,i)=>{
    const x=i%7, y=Math.floor(i/7);
    const terrain=(((x-3)**2+(y-2)**2) < 5);
    const color= kind==='terrain' ? (terrain ? (x>2?ochre:mint):blue)
      : (kind==='map' ? (x===Math.round(2.7+Math.sin(y)*1.5) || (x===3&&y>1) ? blue : mint)
      : ([accent,mint,ochre,tint][(i*7+Math.floor(i/4)+(seed%13))%4]));
    return s('rect',{key:i,x:17*x+11,y:14*y+9,width:15,height:12,rx:2,fill:color,
      opacity:kind==='matrix' ? ((i+seed)%5===0?.18:.35+((i*13+seed)%6)/10) : .75});
  });
  const tracing = (kind) => {
    const wave = Array.from({length:16},(_,i)=>{
      const x=13+i*8; let y;
      if (kind==='spectrum') y=56-36*Math.exp(-((i-4)**2)/2)-24*Math.exp(-((i-10)**2)/2);
      else y=38+11*Math.sin((i+seed%8)/2)+8*Math.sin(i*1.9);
      return [x,Math.round(y)];
    });
    return [line(12,65,134,65,edge),line(12,65,12,8,edge),
      poly(wave.map(p=>p.join(',')).join(' ')),
      text(72,81,kind==='spectrum'?(zh?'波长':'Wavelength'):(zh?'时间':'Time'),11),...(kind==='spectrum'?wave.filter((_,i)=>i%3===1).map(([x,y])=>circle(x,y,2.8)):[])];
  };
  const glyph = (kind) => {
    if (kind==='matrix' || kind==='terrain' || kind==='map' || kind==='image') return grid(kind);
    if (kind==='signal' || kind==='spectrum') return tracing(kind);
    if (kind==='cube' || kind==='frames') return [
      rect(30,5,109,47,tint,accent),rect(21,13,109,47,tint,accent),rect(12,22,109,47,tint,accent),
      line(12,53,121,53,edge),line(12,36,121,36,edge),line(37,22,37,69,edge),line(63,22,63,69,edge),line(89,22,89,69,edge),
      ...(kind==='frames'?[poly('57,31 57,59 79,45 57,31',accent)]:[rect(39,37,23,15,mint),rect(64,54,24,14,ochre)])];
    if (kind==='events') return [
      ...[19,33,47,61].map(y=>line(13,y,134,y,edge)),
      ...Array.from({length:17},(_,i)=>circle(16+(i*29+seed)%114,19+14*((i*7+Math.floor(i/3))%4),3.2,i%2?mint:accent))];
    if (kind==='graph') {
      const points=slug==='skeletal-motion'?[[70,10],[70,27],[48,35],[92,35],[35,53],[107,53],[70,49],[54,66],[86,66]]
        : [[24,35],[46,19],[72,27],[98,14],[112,39],[79,53],[52,55],[126,62],[18,64]];
      const edges=slug==='skeletal-motion'?[[0,1],[1,2],[1,3],[2,4],[3,5],[1,6],[6,7],[6,8]]
        : [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[4,7],[0,8]];
      return [...edges.map(([a,b])=>line(...points[a],...points[b],accent)),...points.map(([x,y],i)=>circle(x,y,4.8,i%3?mint:accent))];
    }
    if(kind==='result-label') return [
      rect(12,16,118,14,tint),rect(12,34,118,14,tint),rect(12,52,118,14,tint),
      circle(22,23,3.5,mint),circle(22,41,3.5,accent),circle(22,59,3.5,ochre),
      line(34,23,89,23,mint,3),line(34,41,112,41,accent,3),line(34,59,74,59,ochre,3)];
    const tokens=slug==='smiles'?['C','C','O']:slug==='protein-sequence'?['M','K','V','L']:slug==='source-code'?['if','(','x',')']:null;
    return tokens ? tokens.map((token,i)=>s('g',{key:i},rect(8+i*33,24,29,26,i%2?tint:edge),text(22+i*33,42,token,14)))
      : [rect(12,12,120,52,tint),line(25,25,119,25,accent,3),line(25,38,99,38,mint,3),line(25,51,108,51,accent,3)];
  };
  const rightType = ['elevation-raster-dem','sar-image','rgb-image','depth-map','microscopy-image','oct-volume'].includes(slug)?'map'
    : slug==='general-time-series'?'signal'
    : ['text','source-code','smiles','protein-sequence'].includes(slug)?'tokens':'result-label';
  const [leftLabel,rightLabel]=usage?[representation,purpose]:[source,representation];
  const labelSize=(v)=>zh?(v.length>11?14:17):(v.length>24?14:v.length>20?15:17);
  const card=(x,kind,label)=>
    s('g',{transform:'translate('+x+' 14)'},rect(0,0,240,117,'transparent'),
      s('g',{transform:'translate(50 8)'},...glyph(kind)),text(120,107,label,labelSize(label)));
  const inputType=usage?shape:({matrix:'tokens',cube:'image',terrain:'image',frames:'image',tokens:'tokens'}[shape]??shape);
  return s('figure',{className:'md-figure md-schematic'},
    s('svg',{viewBox:'0 0 544 145',role:'img','aria-label':leftLabel+' → '+rightLabel,xmlns:'http://www.w3.org/2000/svg'},
      card(12,inputType,leftLabel),line(263,68,281,68),poly('275,63 281,68 275,73'),
      card(292,usage?rightType:shape,rightLabel)));
}

function plate(h, height, title, marks, caption) {
  return h('figure',{className:'md-figure md-schematic'},
    h('svg',{viewBox:'0 0 480 '+height,role:'img','aria-label':title},...marks),
    h('figcaption',null,caption))
}

export function comparison(h,title,a,b) {
  const marks=[]
  const scale=Math.max(...a.concat(b).map(Number))
  const ink=['#215c9d','#167467']
  for(const [i,row] of [a,b].entries()){
    const y=12+55*i, w=408/row.length
    marks.push(h('text',{x:24,y:y+27,textAnchor:'middle',fontSize:16,fill:ink[i]},i?'乙':'甲'))
    row.forEach((value,j)=>{
      const x=45+j*w
      marks.push(h('rect',{x,y,width:w-5,height:43,fill:'#fff',rx:3}))
      if(Number.isFinite(scale)){
        const height=35*Number(value)/scale
        marks.push(h('rect',{x,y:y+43-height,width:w-5,height,fill:ink[i],opacity:.17}),
          h('line',{x1:x,x2:x+w-5,y1:y+43-height,y2:y+43-height,stroke:ink[i],strokeWidth:1.6}))
      }else{
        marks.push(h('rect',{x,y,width:w-5,height:43,rx:3,stroke:ink[i],fill:'none',opacity:.5}))
      }
      marks.push(h('text',{x:x+(w-5)/2,y:y+27,textAnchor:'middle',fontSize:17,fill:'#123e70'},value))
    })
  }
  return plate(h,122,title+'。甲 '+a.join('，')+'。乙 '+b.join('，'),marks,title+'（示例）')
}

export function processFigure(h,labels,title){
  const marks=[]
  labels.forEach((label,i)=>{
    const x=80+160*i
    marks.push(h('circle',{cx:x,cy:29,r:14,fill:['#2865a2','#4986bd','#187c70'][i]}),
      h('text',{x,y:34,fontSize:15,textAnchor:'middle',fill:'#fff'},i+1),
      h('text',{x,y:69,fontSize:label.length>10?13:15,textAnchor:'middle',fill:'#123e70'},label))
    if(i<2)marks.push(h('path',{d:'M'+(x+22)+' 29h115m-7 -5 7 5 -7 5',fill:'none',stroke:'#649ad1',strokeWidth:1.8}))
  })
  return plate(h,88,labels.join(' → '),marks,title+'示意')
}
