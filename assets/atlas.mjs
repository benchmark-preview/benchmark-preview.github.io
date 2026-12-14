// A retained figure belongs to one section only. All values below are illustrative.
const section = new Map([
  ['radio-astronomical-image',3], ['spectrum',2], ['charge-density-field',2],
  ['chromatin-accessibility-measurement',2], ['oct-volume',3]
])

export function illustration(h,slug,index,zh) {
  if (section.get(slug)!==index) return null
  const B='#2168a7',G='#00796f',R='#be4939',D='#102f50',W='#fff'
  const rep=(count,f)=>Array.from({length:count},(_,i)=>f(i))
  const path=(d,stroke=B,fill='none',strokeWidth=2)=>h('path',{d,stroke,fill,strokeWidth,strokeLinecap:'round',strokeLinejoin:'round'})
  const box=(x,y,width,height,fill,rx=2)=>h('rect',{x,y,width,height,rx,fill})
  const dot=(cx,cy,r,fill)=>h('circle',{cx,cy,r,fill})
  const label=(x,y,text,fill=D)=>h('text',{x,y,fill,fontSize:13,textAnchor:'middle'},text)
  const curve=(n,point)=>rep(n,i=>(i?'L':'M')+point(i).join(' ')).join('')
  const cap=(cn,en,...items)=>{
    const title=zh?cn:en
    return h('figure',{className:'md-figure md-schematic'},
      h('svg',{viewBox:'0 0 480 144',role:'img','aria-label':title,style:{borderRadius:6}},...items),
      h('figcaption',null,title))
  }
  if(slug==='radio-astronomical-image'){
    const S=Math.sin,C=Math.cos
    return cap('双瓣射电源的等强度线示意，十字标记位于两个亮峰之间','Illustrative radio contours around two lobes and a central reference',
      box(20,6,440,132,D,5),
 rep(100,i=>dot(28+(i*177)%423,12+(i*i*17)%120,.5+i%3*.25,'#ffffff69')),
 ...[135,335].map((x,k)=>rep(8,i=>path(rep(91,j=>{
   const a=j*Math.PI/45,r=1+.06*C(3*a+i*.24)+.026*S(7*a+k)
   return (j?'L':'M')+(x+i*(k?-4:4)+(94-i*12)*C(a)*r)+' '+(72+(53-i*7)*S(a)*r+8*C(a)*(k?1:-1))
 }).join('')+'Z',i>=6?'#ffe9a5':'#85d7fd',i>=6?'#ffb742ca':'#409cd331',1))),
 path('M231 72h12m-6 -6v12',W,'none',1.5))
  }
  if(slug==='spectrum'){
    // A constant redshift stretches both wavelengths and line spacings.
    const x=nm=>25+(nm-380)*1.28
    const lines=[410.2,434.0,486.1,656.3]
    return cap('氢谱线红移示意。上下两排共用波长轴，长波一端的位移更大。',
      'Illustrative hydrogen redshift on a shared wavelength axis. Longer wavelengths shift farther.',
      ...[1,1.08].map((factor,row)=>{
        const y=14+row*59
        return [box(17,y,445,35,D,4),...lines.map(nm=>{
          const p=x(factor*nm),color='hsl('+Math.max(0,258-(factor*nm-400)*1.02)+' 95% 66%)'
          return [rep(7,k=>h('rect',{x:p-k-.5,y,width:2*k+1,height:35,fill:color,opacity:.115})),
            box(p-.75,y,1.5,35,W,0),row&&path('M'+x(nm)+' 49L'+p+' 73',B,'none',1.4)]
        }),label(269,y+22,'z = '+(row?'0.08':'0'),W)]
      }),rep(7,i=>[path('M'+x(400+50*i)+' 111v5',D,'none',1),label(x(400+50*i),131,400+50*i)]),label(461,131,'nm'))
  }
  if(slug==='charge-density-field'){
    // Trace level sets of two overlapping Gaussian peaks via marching squares.
    const field=(x,y)=>Math.exp(-((x-171)**2+y*y)/6200)+Math.exp(-((x-309)**2+y*y)/6200)
    function contour(level){
      let d=''
      for(let x=36;x<444;x+=3)for(let y=-66;y<66;y+=3){
        const corners=[[x,y],[x+3,y],[x+3,y+3],[x,y+3]]
        const hits=[]
        corners.forEach(([a,b],i)=>{
          const [c,e]=corners[(i+1)%4],u=field(a,b),v=field(c,e)
          if((u<level)===(v<level))return
          const t=(level-u)/(v-u)
          hits.push((a+t*(c-a)).toFixed(2)+' '+(72+.56*(b+t*(e-b))).toFixed(2))
        })
        if(hits.length===2)d+='M'+hits.join('L')
      }
      return d
    }
    return cap('双峰密度场截面示意。蓝线围住两峰，阈值升高到橙线时，两个区域分开。',
      'Two model density peaks share a blue contour but separate at the higher orange threshold.',
      box(15,6,450,132,D,5),rep(8,i=>path(contour(.58+i*.06),i<6?'#7dd5ef':'#ffb461','none',1.4)),
      ...[171,309].map(x=>dot(x,72,3,W)))
  }
  if(slug==='chromatin-accessibility-measurement'){
    const intervals=rep(24,i=>{
      const start=Math.round((i%4?120:328)+42*Math.sin(i*2.4)+16*Math.cos(i*.8))
      return [start,start+58+Math.round(30*Math.sin(i*1.6))]
    })
    const coverage=x=>intervals.filter(([a,b])=>x>=a&&x<b).length
    return cap('同一坐标上的片段堆叠示意。下方每条短线代表一个片段，上方曲线记录该处的覆盖数。',
      'Illustrative fragment alignment. The upper profile counts overlapping fragments below.',
      rep(9,i=>path('M'+(40+50*i)+' 10v120','#dbe6f2','none',1)),
      path(curve(441,i=>[20+i,68-3.8*coverage(20+i)])+'V68H20Z',B,'#c6e3f6',1.4),
      intervals.map(([a,b],i)=>box(a,78+i*2.1,b-a,1.45,i%4?B:G,0)))
  }
  const peak=x=>104-86*Math.exp(-(((x-238)/19)**2))-14*Math.sin(x/48)**2
  return cap('等距抽片示意。红色窄峰落在两次取样之间，单看蓝色采样点会漏掉局部变化。',
    'A narrow peak between regularly spaced slices is missed by the blue samples.',
    box(196,9,48,105,'#fce4d9',3),path(curve(425,i=>[28+i,peak(28+i)]),R,'none',2.2),
    rep(6,i=>{
      const x=28+i*84
      return [path('M'+x+' 12V114','#a4bfd9','none',1),dot(x,peak(x),5,B),label(x,134,i*20)]
    }))
}
