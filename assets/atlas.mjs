// Shared drawing primitives. The four compositions in each entry belong to that entry alone.
export function illustration(h,slug,index,zh) {
 const B='#246bb2',G='#098378',R='#c94e40',D='#153858',L='#c9e0f2',W='#fff',Y='#e69a31'
 const prefix='plate-'+slug+'-'+index+'-'
 const colors=[B,G,R,D,L,Y]
 const paint=(c,type)=>colors.includes(c)?'url(#'+prefix+type+colors.indexOf(c)+')':c
 const stops=(c,light,dark)=>[n('stop',{offset:0,stopColor:light}),n('stop',{offset:'.55',stopColor:c}),n('stop',{offset:1,stopColor:dark})]
 const tint=(c,v)=>'#'+c.slice(1).match(/../g).map(x=>Math.round(parseInt(x,16)*(1-Math.abs(v))+Math.max(v,0)*255).toString(16).padStart(2,'0')).join('')
 const defs=()=>n('defs',null,...colors.flatMap((c,i)=>[
   n('linearGradient',{id:prefix+'wash'+i,x2:0,y2:1},...stops(c,tint(c,.15),tint(c,-.07))),
   n('radialGradient',{id:prefix+'bead'+i,cx:'.32',cy:'.26',r:'.78'},...stops(c,tint(c,.54),tint(c,-.23))),
   n('linearGradient',{id:prefix+'fade'+i,x2:0,y2:1},n('stop',{stopColor:c,stopOpacity:.23}),n('stop',{offset:1,stopColor:c,stopOpacity:.015}))
 ]))
 const n=(tag,props,...kids)=>h(tag,props,...kids)
 const rep=(count,fn)=>Array.from({length:count},(_,i)=>fn(i))
 const path=(d,stroke=B,fill='none',strokeWidth=2)=>n('path',{d,stroke,fill,strokeWidth,strokeLinecap:'round',strokeLinejoin:'round'})
 const box=(x,y,width,height,fill=L,rx=2)=>n('rect',{x,y,width,height,rx,fill:width>8&&height>8?paint(fill,'wash'):fill})
 const dot=(cx,cy,r=4,fill=B)=>n('circle',{cx,cy,r,fill:r>=8?paint(fill,'bead'):fill})
 const say=(x,y,text,fill=D,fontSize=15)=>n('text',{x,y,fill,fontSize,fontWeight:550,textAnchor:'middle'},text)
 const line=(x,y,u,v,color=B,w=2)=>path('M'+x+' '+y+'L'+u+' '+v,color,'none',w)
 const move=(x,y,children,scale=1)=>n('g',{transform:'translate('+x+' '+y+') scale('+scale+')'},...children)
 const wave=(x,y,w,count,fn,c=B,sw=2)=>{
   const d=rep(count,i=>(i?'L':'M')+(x+w*i/(count-1))+' '+(y-fn(i))).join('')
   if(w<170||slug==='oct-volume'||!colors.includes(c))return path(d,c,'none',sw)
   const fill=rep(count,fn).every(v=>v>=0)
   return [fill&&path(d+'V'+y+'H'+x+'Z','none',paint(c,'fade')),line(x,y,x+w,y,'#809fbb',.65),
     rep(21,i=>line(x+w*i/20,y,x+w*i/20,y+(i%5?2:5),'#809fbb',.7)),
     path(d,c,'none',sw),count<=30&&rep(count,i=>dot(x+w*i/(count-1),y-fn(i),2.7,c))]
 }
 const bars=(x,y,values,w,c=B)=>[line(x,y+1,x+w*(values.length-.25),y+1,'#9eb9d2',.8),values.map((v,i)=>box(x+w*i,y-v,w*.75,v,typeof c==='function'?c(i):c))]
 const grid=(x,y,rows,cols,w,fn)=>rep(rows,i=>rep(cols,j=>box(x+j*w,y+i*w,w-1,w-1,fn(i,j),1)))
 const pts=(data,c=B,r=4)=>data.map(([x,y])=>dot(x,y,r,c))
 const S=Math.sin,C=Math.cos,E=Math.exp
 const cell=(x,y,r,c)=>move(x,y,[
   dot(0,0,r,tint(c,.72)),n('circle',{r,fill:'none',stroke:c,strokeWidth:.85}),
   rep(9,i=>dot(.74*r*C(i*.698),.74*r*S(i*.698),r*.055,c)),dot(-r*.1,r*.08,.44*r,c),dot(0,0,r*.13,W)])
 const cap=(cn,en,...items)=>h('figure',{className:'md-figure md-schematic'},h('svg',{viewBox:'0 0 480 144',role:'img','aria-label':zh?cn:en,style:{background:'linear-gradient(155deg,#f8fbff,#edf4fb)',borderRadius:6}},defs(),...items),h('figcaption',null,zh?cn:en))
 const pair=(cn,en)=>zh?cn:en
 const pages={
 text:()=>[
 cap('调换主语和宾语，追赶方向也随之改变','Exchanging the participants reverses the chase',rep(2,i=>move(240,38+i*68,[
  rep(2,j=>move(j?136:-136,0,[dot(0,0,26,j?G:B),say(0,6,j?'B':'A',W,19)])),
  path(i?'M100 0H-100l9 -7m-9 7 9 7':'M-100 0H100l-9 -7m9 7-9 7',i?G:B),
  box(-38,-15,76,30,W,15),say(0,5,pair('追赶','chases'),i?G:B)]))),
 cap('同一回答随上一轮提问改变含义','A reply depends on its question',rep(2,i=>move(26,14+i*73,[
  dot(22,19,18,i?G:B),dot(22,14,5,W),path('M13 28Q22 12 31 28Z',W,W,1),
  box(54,0,180,40,L,12),path('M55 16L46 24H56',L,L),say(144,25,i?pair('接受退款吗？','Accept a refund?'):pair('能听清吗？','Can you hear me?')),
  path('M247 20H286l-6 -6m6 6-6 6','#7497b6','none',1.5),box(303,0,104,40,i?G:B,13),say(355,25,pair('可以','Yes'),W)]))),
 cap('否定词连接动作与语境','Negation in context',...['车','没','来'].map((v,i)=>say(106+i*132,89,zh?v:['bus','not','arrive'][i],i===1?R:D,21)),path('M106 61Q172 0 238 61Q304 0 370 61M106 102Q238 158 370 102',R)),
 cap('前文铺垫和目标台词在时间上相接','Dialogue history precedes the target',rep(6,i=>box(23+i*72,23+i%2*38,65,27,i===5?R:B)),path('M23 100v8h352v-8M384 100v8h64v-8'),say(199,129,pair('上文','History')),say(416,129,pair('台词','Target'),R))],
 'source-code':()=>[
 cap('最后一次循环是否执行，取决于边界条件','An inclusive boundary adds one iteration',say(69,48,'i < 3'),say(69,108,'i ≤ 3'),rep(4,i=>[dot(152+i*85,43,18,i===3?L:B),dot(152+i*85,103,18,i===3?R:B),say(152+i*85,48,i,i===3?D:W),say(152+i*85,108,i,W)])),
 cap('保序去重只留下每个值第一次出现的位置','Keep the first occurrence in order',...[3,1,3,2,1].map((v,i)=>[say(64+i*86,31,v,D,21),i===2||i===4?path('M'+(54+i*86)+' 48l20 20m0 -20-20 20',R):line(64+i*86,45,128+[0,1,0,2][i]*104,96,G)]),say(128,120,3),say(232,120,1),say(336,120,2)),
 cap('减法树左右分支交换后含义改变','Operand order in subtraction trees',rep(2,i=>move(136+208*i,35,[path('M-60 60L0 0 60 60'),dot(0,0,18,D),say(0,5,'−',W),say(-60,84,i?'b':'a',B,20),say(60,84,i?'a':'b',G,20)]))),
 cap('多种自然语言查询可以指向同一段代码','Two queries can match one function',say(111,39,pair('升序排列','Ascending order')),say(111,108,pair('从小到大','Smallest first')),path('M194 33L276 72 194 103'),box(276,48,169,48,D),say(360,77,'sorted(xs)',W,18))],
 'rna-expression':()=>[
 cap('分子数相差四倍，三种基因的组成比例不变','Fourfold totals with identical composition',rep(2,i=>[say(51,45+i*62,i?'400':'100'),...[0,1,2].map(j=>box(90+[0,1,4][j]*(i?35:8.75),23+i*62,[1,3,6][j]*(i?35:8.75),33,[B,G,Y][j]))])),
 cap('细胞在组织中的局部聚集和散布','Local clusters and scattered cells',rep(80,i=>dot(35+(i*67)%410,16+(i*83)%113,4,L)),rep(26,i=>dot(158+S(i*4)*i*1.5,68+C(i*4)*i*1.5,4,B)),rep(12,i=>dot(276+i*14,70+42*S(i*3.8),5,G))),
 cap('对数变换压缩高计数区间','Log scaling compresses high counts',path('M53 15V117H445',D),wave(54,116,380,100,i=>Math.log1p(i)*21,G,3),line(54,116,434,19,L),say(155,29,'ln(1 + x)',G),say(419,136,'x')),
 cap('按细胞条码连接两种测量，空心位置无配对','Barcode join with one unmatched cell',say(58,38,'RNA'),say(58,115,'ADT'),...[0,1,2,3].map(i=>[box(105+i*91,14,56,33,B),say(133+i*91,36,'C'+i,W),i===2?say(315,111,'∅',R,24):[line(133+i*91,48,133+i*91,91),dot(133+i*91,108,17,G),say(133+i*91,113,'C'+i,W)]]))],
 'protein-abundance-measurement':()=>[
 cap('三个标记的观测信号与背景参照','Observed markers with background ticks',...[6,8,80].map((v,i)=>[say(53,35+i*43,'ABC'[i]),box(80,19+i*43,v*4,21,B),line(80+[5,7,9][i]*4,14+i*43,80+[5,7,9][i]*4,46+i*43,R,3),say(80+v*4+25,36+i*43,v)])),
 cap('左上角的细胞转录读数低而蛋白读数高','High protein despite low RNA in the upper left',rep(5,i=>line(70,18+i*24,451,18+i*24,L,1)),path('M70 12V114H451',D),say(37,23,pair('蛋白','Protein')),say(416,135,'RNA'),rep(150,i=>dot(91+i*2.29,99-i*.49+9*C(i*7)+6*S(i*5),2.35,'#2c78b5aa')),n('ellipse',{cx:122,cy:29,rx:35,ry:22,stroke:R,strokeDasharray:'3 3',fill:'#fee7de'}),pts([[103,24],[129,19],[119,39],[144,31]],R,4)),
 cap('从高背景通道中辨认第二群信号','A second population above background',wave(29,115,416,130,i=>87*E(-((i-35)**2)/300)+56*E(-((i-94)**2)/240)),line(238,24,238,119,R),say(133,19,pair('背景','Background')),say(337,45,pair('高信号','High signal'),G)),
 cap('细胞表面与细胞核中的标记位置','Surface versus nuclear markers',dot(231,72,64,L),dot(231,72,31,W),rep(10,i=>dot(231+61*S(i*.628),72+61*C(i*.628),4,G)),pts([[220,63],[227,84],[246,76],[233,55]],R),path('M221 79L135 94H61',R),path('M287 47L353 34H420',G),say(91,85,pair('核内','Nuclear')),say(386,24,pair('表面','Surface')))],
 'chromatin-accessibility-measurement':()=>[
 cap('部分重叠的区间有不同的起点与终点','Overlapping intervals on a genomic axis',box(164,25,118,90,'#ffe2bb'),line(48,59,282,59,B,9),line(164,86,398,86,G,9),rep(4,i=>say(48+i*117,132,100+i*50)),say(223,18,pair('重叠','Overlap'))),
 cap('把覆盖相同坐标的片段堆叠起来看峰','Stacked fragments reveal a peak',rep(24,i=>line(140+S(i*8)*46,129-i*4,255+S(i*5)*28,129-i*4,B,2)),rep(7,i=>line(331+S(i)*19,129-i*5,403+C(i)*20,129-i*5,G)),line(14,135,466,135,D)),
 cap('常见区间与少数细胞特有的区间','Common and cell-restricted intervals',grid(90,12,5,12,24,(i,j)=>j===1?B:j===8&&i<2?R:(j*3+i*5)%7===0?G:L),say(58,76,pair('细胞','Cells')),say(426,76,pair('区间','Regions'))),
 cap('两套条码通过配对表对应，行号并不相同','Two barcode systems joined by a mapping',rep(3,i=>[say(68,32+i*43,'R'+i),say(414,32+i*43,'A'+i),path('M98 '+(27+i*43)+'C205 '+(27+i*43)+' 275 '+(27+(i+1)%3*43)+' 384 '+(27+(i+1)%3*43),[B,G,R][i])]))],
 'dna-methylation':()=>[
 cap('相同比例，覆盖深度分别为二十和四','Equal fractions from twenty and four reads',rep(20,i=>dot(45+20*i,41,8,i<15?B:L)),rep(4,i=>dot(45+20*i,100,8,i<3?B:L)),say(312,105,'15/20 = 3/4',D,20)),
 cap('一组相邻位点上连续出现的差异','Consistent differences at neighbouring sites',box(175,10,147,119,'#fce5c1'),rep(11,i=>[line(39+i*39,114,39+i*39,91-i%3*11,D),dot(39+i*39,91-i%3*11,5,B),dot(39+i*39,i>3&&i<8?26+i%2*9:85-i%3*11,5,R)])),
 cap('比例的端点在对数比值坐标上被拉开','Log odds spread out values near the endpoints',line(45,72,440,72,L),wave(42,72,395,99,i=>13*Math.log((i+1)/(99-i)),B,3),say(53,35,'0.01'),say(242,97,'0.5'),say(423,114,'0.99')),
 cap('同一名参与者的两份组织样本','Two tissue samples from one participant',say(78,75,'ID 17'),path('M110 69H191V28H315M191 69V113H315'),dot(338,28,17,G),dot(338,113,17,Y),say(396,33,'17-A'),say(396,118,'17-B'))],
 'mirna-expression':()=>[
 cap('成熟体可以取自发夹的两侧','Two arms of a hairpin precursor',path('M49 39H366C448 39 448 106 366 106H49',B,'none',4),rep(14,i=>line(75+i*20,46,75+i*20,98,L,4)),line(97,39,242,39,R,7),line(131,106,292,106,G,7),say(167,24,'5p',R),say(211,132,'3p',G)),
 cap('两个候选表达谱沿同一组样本反向变化','Opposing profiles across the same samples',wave(34,110,405,25,i=>3.6*i+6*S(i*7)),wave(34,24,405,25,i=>-3.6*i+8*C(i*5),R),say(79,17,'miRNA',R),say(73,131,'mRNA',B)),
 cap('把同一前体的两条成熟序列分开统计','Separating two arms of the same precursor',rep(2,i=>[dot(145+195*i,70,47,L),path('M0 0','none'),say(145+195*i,76,i?'10%':'90%',D,19),n('circle',{cx:145+i*195,cy:70,r:48,stroke:i?G:B,strokeWidth:9,strokeDasharray:(i?30:271)+' 302',fill:'none'})])),
 cap('同一批样本可测不同长度的表达向量','Two expression matrices share rows but not columns',grid(48,18,5,5,21,(i,j)=>(i+j)%3?L:B),grid(226,18,5,10,21,(i,j)=>(i*4+j)%5?L:G),rep(5,i=>line(162,28+i*21,215,28+i*21,D)))],
 'antibody-hashing-measurement':()=>[
 cap('两种标签同时较强时不能只看最大值','Two strong tags in the second cell',rep(2,i=>[dot(126+222*i,71,60,L),rep(18,j=>dot(126+222*i+46*C(j*.349),71+46*S(j*.349),6,i&&j%2?R:B)),say(126+222*i,76,i?'A + B':'A')])),
 cap('一个液滴中的两个细胞可能来自不同样本','Two cells inside one droplet',path('M240 7C217 30 171 62 182 101C194 146 292 145 300 95C306 60 255 21 240 7Z',B,'#d7edff'),
 path('M194 80Q198 63 224 39',W,'none',5),cell(216,87,23,B),cell(265,91,21,R),
 rep(2,i=>[line(i?288:193,88,i?387:93,51,i?R:B,1),dot(i?387:93,51,4,i?R:B),say(i?408:72,56,i?'B':'A')])),
 cap('最大值与次大值之间的差距','Gap between the two strongest tags',line(45,44,436,44,L,8),line(45,104,436,104,L,8),line(54,44,418,44,G,5),line(340,104,356,104,R,5),pts([[54,44],[418,44],[340,104],[356,104]],D,6),say(233,30,'120 − 3'),say(349,89,'100 − 95')),
 cap('标记样本来源的列单独存放','Separate sample tags from predictive inputs',grid(31,17,4,8,27,(i,j)=>(i+j)%4?L:B),line(271,10,271,135,R),grid(299,17,4,3,27,(i,j)=>i%3===j?Y:L),say(427,77,'HTO'))],
 'copy-number-variation':()=>[
 cap('两段增益落在相反的染色体末端','Gains at opposite ends of a segment',path('M53 72H276V38H426',B,'none',5),path('M53 38H202V72H426',R,'none',3),say(31,43,3),say(31,77,2),rep(5,i=>say(90+i*75,117,i+1))),
 cap('整段增益与孤立尖峰的尺度不同','A broad gain and an isolated spike',path('M24 54H112V19H295V54H452M24 119H191V85H207V119H452',G),box(113,20,180,32,L),box(192,86,14,32,Y)),
 cap('区间长度决定加权贡献','Relative lengths determine the weighted mean',box(42,29,238,62,B),box(280,29,158,62,G),say(158,65,'60% × 2',W,20),say(358,65,'40% × 3',W,20),say(240,122,'1.2 + 1.2 = 2.4')),
 cap('样本的分段边界与基因边界未必重合','Gene and segment boundaries differ',box(148,14,209,112,'#ffe6be'),rep(3,i=>[box(40,37+i*30,142+i*57,19,B),box(183+i*57,37+i*30,253-i*57,19,G)]),say(253,27,pair('基因范围','Gene span')))],

 'elevation-raster-dem':()=>[
 cap('相同海拔可以位于山脊或谷底','Ridge and valley share a centre height',rep(2,j=>move(16+j*234,0,[
  rep(10,k=>path(rep(81,i=>(i?'L':'M')+(i*2.65)+' '+(71+(j?-1:1)*(34*(1-C((i-40)*.078))/2)+k*3.6)).join(''),tint(j?B:G,.16+k*.074),'none',1.6)),
  line(4,71,208,71,D,.7),dot(106,71,5,R),say(106,55,'100 m'),say(22,j?25:98,j?'104 m':'96 m')]))),
 cap('地表与裸地的高差可表示建筑高度','Subtract bare terrain from surface height',path('M22 112L453 91',G),path('M91 108V51H187V103M267 99V21H371V94',B,L),line(390,20,390,95,R),say(422,58,'Δh',R)),
 cap('水平距离二十米，高差四米','Four metres of rise over twenty metres',path('M49 103H403V32Z',B,L),say(218,125,'20 m'),say(436,73,'4 m'),say(295,55,'20%')),
 cap('边界两侧的邻域分属不同集合','A patch crossing a split boundary',grid(126,9,5,9,25,(i,j)=>j>4?'#f5d5cc':L),path('M177 34H300V108H177Z'),line(251,6,251,138,R,3),dot(238,71,6,D),say(66,70,pair('训练','Train')),say(405,70,pair('留出','Holdout')))],
 'hyperspectral-image':()=>[
 cap('同一像素沿波段方向取出一条光谱','Read a spectrum through one pixel',rep(8,i=>move(14+i*11,64-i*7,[grid(0,0,7,12,9,(a,b)=>'hsl('+(209-i*22)+' 49% '+(46+12*S(a+b+i*.4)+10*C(b))+'%)'),box(36,27,8,8,W,0),dot(40,31,2,D)])),
 path('M131 46L205 18H245V38',D,'none',1),dot(131,46,3,R),
 wave(245,119,211,128,i=>79-49*E(-((i-61)**2)/68)-23*E(-((i-102)**2)/38)+9*S(i*.14)+2*C(i*2),R),say(446,138,'λ')),
 cap('整体亮度不同的两条曲线仍有相近的吸收谷','Shared absorption minima under different lighting',rep(2,j=>wave(35,123,402,88,i=>(j?.48:1)*(92-55*E(-((i-21)**2)/38)-39*E(-((i-66)**2)/72)+6*C(i*.22)),j?G:B)),line(132,14,132,127,L),line(340,14,340,127,L)),
 cap('从大量窄波段投影到三个特征平面','Project narrow bands onto three planes',rep(18,i=>line(31+i*9,28,31+i*9,112,i%2?G:B,6)),path('M204 69H261l-8 -7m8 7-8 7'),rep(3,i=>box(305+i*28,44-i*11,79,78,[B,G,Y][i]))),
 cap('道路边缘错开一格会改变像素配对','A one-pixel offset along a road',rep(2,k=>grid(74+k*183,14,6,8,19,(i,j)=>j===i+k?D:j>i+k?L:G)),line(140,60,348,60,R),pts([[140,60],[348,60]],R,5))],
 'multispectral-image':()=>[
 cap('可见光之外还保留近红外、短波红外等独立波段','Selected bands extend beyond visible light',...[B,G,R,'#84409e','#50316b'].map((c,i)=>[box([28,88,151,230,350][i],36,[46,46,50,78,102][i],56,c),say([51,111,176,269,401][i],70,['B','G','R','NIR','SWIR'][i],W)]),line(26,112,451,112,D)),
 cap('河岸外扩前后的淹水区域','Flood extent beyond the original river bank',rep(13,i=>rep(5,j=>box(5+i*37,3+j*28,34,25,['#b9d9ac','#dce7c1','#96c8ac','#e6dbac'][(i*3+j*j)%4],1))),
 path('M0 86L151 45L480 76M398 0L364 144',W,'none',5),
 path('M112 0Q386 61 124 144H275Q489 48 251 0','#7eb6da','#b1d9f1'),
 path('M156 0Q405 58 176 144H217Q452 54 196 0',B,B),
 rep(4,i=>path('M'+(164+i*8)+' 0Q'+(414+i*9)+' 58 '+(184+i*8)+' 144','#6ba7d5','none',.8)),
 box(361,61,110,32,W,6),say(416,82,pair('洪泛区','Floodplain')),line(361,77,340,73,D),dot(340,73,3,D)),
 cap('同样的红光读数，不同的近红外响应','Same red reflectance, different infrared response',bars(62,110,[20,100],62,i=>i?G:R),bars(301,110,[20,12],62,i=>i?G:R),say(122,133,'NDVI +0.67'),say(363,133,'NDVI −0.25')),
 cap('完整波段栈与三色预览能支持的分析不同','Full band stack versus colour preview',rep(13,i=>box(22+i*12,44-i*2,58,73,'hsl('+(204-i*12)+' 52% 47%)')),path('M221 71H301M291 65L301 71 291 77'),[R,G,B].map((c,i)=>box(322+i*34,32,33,78,c)))],
 'depth-map':()=>[
 cap('桌面前缘和远墙之间没有中间表面','No surface lies halfway between desk and wall',path('M34 64H182V77H34ZM49 77V127M162 77V127M399 16V127',D,L,4),line(99,36,398,36,G),dot(195,66,5,R),say(265,27,'3.6 m'),say(103,55,'1.2 m')),
 cap('同色柜门在深度方向凸出','Door relief appears in depth',rep(2,k=>move(35+k*245,15,[
  box(0,0,164,114,k?B:'#d7e0e7'),rep(3,i=>[box(4+i*53,5,49,104,k&&i===1?G:k?'#90bce0':'#c7d4de'),
    rep(3,j=>line(10+i*53,17+j*5,45+i*53,17+j*5,k?'#c6e4eb':'#a7bac9',1)),
    box(41+i*53,48,5,21,D)]),
  k&&path('M56 5L65 0H113L105 5V109L113 103V0',G,'#055d59',1)
 ])),say(240,80,'→',B,23)),
 cap('从零到八米的固定距离标尺','A fixed depth scale from zero to eight metres',rep(80,i=>box(40+i*5,45,5.3,48,'hsl(207 55% '+(97-i*.83)+'%)',0)),rep(5,i=>say(40+i*100,119,2*i+' m')),path('M132 31L140 43 148 31Z',R,R)),
 cap('左右镜头观察同一物体时有视差','Parallax between the colour and depth sensors',dot(224,26,16,Y),path('M94 120L224 26 382 120M139 120L224 26 322 120',B),box(79,111,72,21,D),box(309,111,89,21,G),say(116,127,'RGB',W),say(355,127,'D',W))],
 'microscopy-image':()=>[
 cap('倍率变化后比例尺也要跟着变化','A scale bar changes with magnification',dot(115,60,26,G),dot(115,60,10,D),dot(340,60,52,G),dot(340,60,20,D),line(89,119,141,119,D,4),line(288,119,392,119,D,4),say(115,138,'20 µm'),say(340,138,'20 µm')),
 cap('细胞密集区和孤立细胞的空间关系','A dense group and scattered cells',rep(36,i=>[dot(145+55*C(i*3.6)*i/36,72+58*S(i*3.6)*i/36,9,L),dot(145+55*C(i*3.6)*i/36,72+58*S(i*3.6)*i/36,4,B)]),pts([[264,31],[362,55],[305,117],[396,103]],G,10)),
 cap('小视野截断轮廓，大视野保留周围组织','Small and large fields of view',rep(11,i=>dot(62+i*35,71+30*S(i*4),17,L)),dot(237,68,38,G),dot(237,68,17,D),path('M215 44h44v44h-44Z',R),path('M153 10H323V133H153Z',B)),
 cap('根据坐标把细胞条码定位到组织切片','Locate a barcode within the tissue',path('M44 70Q95 -14 203 37T418 41Q461 123 288 114T44 70',L,L),line(161,24,161,124,G),line(45,81,275,81,G),dot(161,81,8,R),path('M161 81L240 30H375',R),say(321,22,'Cell 024'))],
 'sar-image':()=>[
 cap('每次穿过明暗边界都会产生一对异级邻居','Count transitions between radar intensity levels',rep(6,i=>[box(60+i*60,16,57,39,i<3?L:D),box(60+i*60,89,57,39,i%2?D:L)]),rep(5,i=>dot(119+i*60,78,4,R)),dot(239,64,4,R)),
 cap('平滑表面反射与墙角二次反射','Specular and double-bounce returns',path('M18 107H211M268 108H437V16',D,'none',4),path('M36 25L111 106 197 25M189 26L197 25 196 34',B),path('M292 23L379 106 435 54 394 15M393 25L394 15 404 17',G)),
 cap('像素对累加到两级灰度共生矩阵','Grey-level pairs populate a co-occurrence matrix',...[2,1,0,2].map((v,i)=>[box(178+i%2*64,25+Math.floor(i/2)*53,62,51,v===2?B:v?G:L),say(209+i%2*64,58+Math.floor(i/2)*53,v,v?W:D,19)]),say(130,55,'1 →'),say(130,107,'4 →'),say(209,18,1),say(273,18,4)),
 cap('侧视成像时屋顶与地面投影可能偏移','Side-looking geometry displaces the roof',path('M23 116H454M261 116V39H352V116',D),box(43,13,42,24,B),path('M84 25L261 39 401 50M84 25L261 116',G),path('M177 116H261',R,'none',6))],
 'grayscale-image':()=>[
 cap('亮度分布相同，边缘数量不同','Equal brightness distributions, different edges',rep(4,i=>[box(40+i*46,29,46,85,i<2?'#202020':'#ddd',0),box(260+i*46,29,46,85,i%2?'#ddd':'#202020',0)]),path('M132 11V24M306 11V24M352 11V24M398 11V24',R)),
 cap('反转背景与笔画，字符拓扑仍然相同','Inverting foreground and background',rep(2,i=>[box(86+i*192,11,110,122,i?'#242424':W),say(141+i*192,100,'8',i?W:'#242424',82)])),
 cap('一个灰度值复制到三个输入通道','Replicate one intensity across three channels',box(49,39,71,67,'#808080'),say(84,78,128,W),[R,G,B].map((c,i)=>[line(121,72,261,29+i*43,c),box(261,15+i*43,143,29,c),say(331,35+i*43,'RGB'[i]+' = 128',W)])),
 cap('手写数字与街景中的同类字符','Pair by digit class rather than physical identity',path('M83 45Q151 -3 171 43T107 104L174 106',D,'none',10),box(296,23,105,98,G),say(348,98,'2',W,75),say(232,81,'≡',B,28))],
 'infrared-image':()=>[
 cap('同样是三十摄氏度，落在不同的色标位置','Thirty degrees on two display scales',rep(2,i=>[rep(80,j=>box(53+j*4.5,21+i*67,5,26,'hsl('+(234-2.96*j)+' 78% 47%)',0)),say(56,64+i*67,10),say(413,64+i*67,i?50:30),dot(413-i*180,34+i*67,8,W),dot(413-i*180,34+i*67,5,D)])),
 cap('冠层和裸露土壤在热图中的相对温差','Canopy and exposed soil temperatures',box(24,17,432,110,Y),rep(4,i=>rep(9,j=>dot(51+j*47,35+25*i,12,i===1&&j===6?R:G)))),
 cap('相同辐射读数可被映射为两套不同配色','Two palettes for the same measured field',rep(2,k=>grid(59+k*202,13,6,8,20,(i,j)=>{const v=E(-((i-2)**2+(j-4)**2)/6);return k?'hsl(0 0% '+(20+76*v)+'%)':'hsl('+(240-v*238)+' 80% 45%)'}))),
 cap('用天球坐标定位红外候选体','Locate infrared candidates by sky position',box(65,8,351,128,D),rep(38,i=>dot(77+i*83%330,16+i*57%107,i%3+1,W)),dot(236,79,7,Y),path('M209 79H224M248 79H265M236 52V66M236 92V108',R))],
 'oct-volume':()=>[
 cap('相邻切面的局部变化沿扫描方向延伸','A localized change across neighbouring slices',rep(6,i=>[
   box(16+i*77,14,65,105,D),
   rep(16,k=>wave(18+i*77,53+k*3.1,61,55,j=>
     (i===2||i===3?27:4)*E(-((j-30)**2)/115)*S(k*.19)+4*C(j*.095)+1.3*S(k*29+j*14),
     ['#618baa','#aac5d9','#d2e5f1','#eff7fd','#547799','#3c617e'][k%6],1.7)),
   say(48+i*77,137,i+1)])),
 cap('一条阴影贯穿多个组织层次','A vertical shadow crosses multiple layers',box(26,9,428,126,D),rep(5,j=>wave(27,30+18*j,424,55,i=>7*S(i/7)-j*3*E(-((i-28)**2)/60),j%2?L:W,3)),box(319,10,24,124,'#102138ca')),
 cap('少量等距切片可能错过局部峰值','Uniform sampling can miss a narrow peak',wave(40,112,396,100,i=>77*E(-((i-42)**2)/11),D),rep(6,i=>[line(40+79*i,33,40+79*i,114,L),dot(40+i*79,112,6,B)])),
 cap('同一眼底上的多条扫描线','Multiple scans of the same retina',dot(238,71,67,'#b75532'),dot(205,68,12,'#ffc679'),path('M205 68Q250 43 240 15M205 68Q271 75 257 124M205 68L267 46',D),rep(6,i=>line(144,30+i*16,332,30+i*16,i===3?Y:W,1.3)))],
 'charge-density-field':()=>[
 cap('两条密度剖面相差一个网格位置','Density profiles offset by one grid point',wave(58,120,362,90,i=>100*E(-((i-42)**2)/330)),wave(58,120,362,90,i=>100*E(-((i-60)**2)/330),R),line(228,11,302,11,D)),
 cap('提高等值面阈值后高密度区域分离','At higher thresholds dense lobes separate',rep(5,i=>n('ellipse',{cx:235,cy:70,rx:191-20*i,ry:61-6*i,stroke:B,fill:'none'})),...[175,295].map(x=>[dot(x,70,30,G),dot(x,70,13,D)])),
 cap('固定体积内细化网格，积分保持稳定','Refining the grid preserves the integral',rep(3,i=>grid(28+153*i,18,2<<i,2<<i,108/(2<<i),()=>[B,G,'#638bc5'][i]))),
 cap('空间密度场与能量分布曲线使用不同的横轴','Space and energy are different coordinates',grid(45,12,7,7,17,(i,j)=>'rgba(29,94,158,'+E(-((i-3)**2+(j-3)**2)/6)+')'),path('M262 15V111H441',D),wave(262,108,175,60,i=>81*E(-((i-23)**2)/17)+52*E(-((i-40)**2)/59),R),say(435,133,'E'))],
 'radio-astronomical-image':()=>[
 cap('双侧射电峰与中心红外候选体','Radio lobes flank an infrared candidate',wave(40,118,400,101,i=>88*(E(-((i-20)**2)/102)+E(-((i-80)**2)/102))),wave(40,117,400,101,i=>63*E(-((i-50)**2)/34),R),say(240,39,'IR',R)),
 cap('弯曲射电结构让几何中点偏离宿主','Bent lobes shift the geometric midpoint',path('M59 37Q113 126 238 120Q356 122 407 41',L,'none',18),dot(59,37,25,B),dot(407,41,21,B),dot(238,120,8,R),line(85,37,382,41,G),dot(233,39,4,G)),
 cap('亮峰周围不同强度的等高线','Nested radio intensity contours',box(20,6,440,132,D,5),
 rep(100,i=>dot(28+(i*177)%423,12+(i*i*17)%120,.5+i%3*.25,'#ffffff69')),
 ...[135,335].map((x,k)=>rep(8,i=>path(rep(91,j=>{
   const a=j*Math.PI/45,r=1+.06*C(3*a+i*.24)+.026*S(7*a+k)
   return (j?'L':'M')+(x+i*(k?-4:4)+(94-i*12)*C(a)*r)+' '+(72+(53-i*7)*S(a)*r+8*C(a)*(k?1:-1))
 }).join('')+'Z',i>=6?'#ffe9a5':'#85d7fd',i>=6?'#ffb742ca':'#409cd331',1))),
 path('M231 72h12m-6 -6v12',W,'none',1.5)),
 cap('天区裁剪后的参照点仍保持相对方位','Reference stars preserve orientation across crops',box(39,9,187,126,D),pts([[83,33],[121,85],[160,48],[186,111],[202,36]],W),path('M100 28h80v80h-80Z',Y),box(310,12,120,120,D),pts([[341,98],[400,42]],W,6),path('M180 28L310 12M180 108L310 132',Y))],

 'rgb-video':()=>[
 cap('拿起与放下的四帧顺序相反','Opposite frame orders distinguish lifting and lowering',rep(2,i=>rep(4,j=>move(65+j*114,52+i*70, [line(-41,0,41,0,D),move(0,-[0,5,18,26][i?3-j:j],[path('M-16 -23h31l-4 22h-22Z',B,L),path('M15 -20q23 3 0 14')])])))),
 cap('目标台词前的沉默也在时间轴上','A pause precedes the spoken response',box(48,31,128,75,L),say(110,77,pair('沉默','Pause')),wave(183,69,258,150,i=>(22+13*C(i*.16))*S(i*1.5),G),line(48,116,441,116,D)),
 cap('保留相邻帧差值的正负方向','Signed frame differences',rep(3,i=>[line(96+i*143,71,96+i*143,71-[21,52,32][i],G,14),line(132+i*143,71,132+i*143,71+[32,52,21][i],R,14)]),line(34,71,444,71,D)),
 cap('上下文镜头和说话者镜头按时间连接','Context and speaker shots on a film strip',box(20,13,438,83,D),rep(7,i=>[box(27+i*61,22,56,65,i<4?L:'#ffe0b6'),dot(44+i*61+(i%2)*21,44,10,D),box(32+i*61+(i%2)*21,56,24,27,B)]),say(141,123,pair('此前镜头','Earlier shots')),say(366,123,pair('目标镜头','Target shot')))],
 'depth-video':()=>[
 cap('手掌先靠近相机再退回','The hand approaches and recedes',rep(5,i=>move(62+89*i,80,[
   path('M-10 20Q-12 11 -22 0L-29 -11Q-28 -18 -22 -13L-14 -6L-16 -31Q-14 -37 -10 -32L-7 -12L-7 -40Q-4 -45 -1 -40L1 -13L3 -35Q7 -40 9 -34L9 -11L13 -26Q19 -30 19 -23L17 1Q16 9 11 15L11 21Z',D,paint([B,G,Y,G,B][i],'wash'),1),
   path('M-13 -6Q0 -1 -3 11M-5 -8Q4 -4 14 -8M-9 16H10',W,'none',.9)
 ],1.62-.33*Math.abs(2-i))),rep(5,i=>say(62+89*i,134,50+20*Math.abs(2-i)+' cm'))),
 cap('椅面高度不变，髋关节逐渐升高','The hip rises above a stationary seat',rep(3,i=>move(80+158*i,118,[path('M-50 -38H5V0M-50 -38V0',G),path('M20 0L19 -33L'+(-27+i*22)+' '+(-37-i*17)+'v-26',D,'none',5),dot(-27+i*22,-37-i*17,6,R),dot(-27+i*22,-75-i*17,10,B)]))),
 cap('累计运动图突出变化集中的区域','Accumulated motion along an arc',rep(13,i=>dot(64+i*29,109-76*S(i*.262),17,'rgba(32,105,170,'+(.2+.65*S(i*.26))+')')),path('M57 106Q237 -77 421 107',G)),
 cap('深度变化与惯性记录的时间参照','Synchronizing depth and inertial observations',path('M72 22H160L232 58 315 22H443'),wave(72,111,371,85,i=>27*S(i*.89)*E(-((i-36)**2)/61),G),line(232,10,232,132,R),say(37,31,'D'),say(37,114,'IMU'))],
 'time-series':()=>[
 cap('两次短峰与一次持续高值','Two peaks versus a sustained plateau',path('M26 106H67V30H103V106H144V30H184V106H221'),path('M255 106H329V30H406V106H449',G),line(19,69,458,69,R,1)),
 cap('腕带三轴记录的方向和偏移','Three wrist axes with different offsets',rep(3,j=>[say(32,33+j*42,'XYZ'[j]),wave(64,26+j*42,378,116,i=>13*S(i*.26+j*1.3)+3*C(i),[R,G,B][j])])),
 cap('同一个时间窗对应不同的采样下标','One time window at two sampling rates',box(202,14,137,112,L),rep(28,i=>line(67+i*14,39,67+i*14,57,B)),rep(84,i=>line(67+i*4.67,78,67+i*4.67,95,G,1)),say(204,133,'60 s'),say(339,133,'120 s'),say(32,50,'64'),say(32,91,'700')),
 cap('按受试者留出整段腕带和胸带记录','Hold out both sensor streams by subject',rep(3,i=>[say(92+145*i,31,'S'+(i+1)),rep(2,j=>wave(32+i*145,64+39*j,118,48,k=>12*S(k/(i+2)+j),i===2?R:B))]),line(309,10,309,135,D))],
 speech:()=>[
 cap('时域','Samples from a voiced interval',wave(27,72,420,240,i=>32*S(.28*i)+12*S(.56*i),B)),
 cap('语调','Rising and falling intonation',path('M26 91Q110 123 200 22M256 41Q342 34 452 120',G)),
 cap('汇总','Temporal pooling',rep(5,j=>bars(35+j*86,120,[21+j*8,44-j*5,68-j*6],21)),line(22,76,453,76,R)),
 cap('切分','Utterance boundaries',box(125,16,184,112,L),wave(22,71,436,168,i=>S(i*1.3)*Math.abs(S(i*.061))*41),line(125,12,125,130,G),line(309,12,309,130,G))],
 'general-audio':()=>[
 cap('相同总能量可以集中在一次碰撞中','A brief impact and a sustained background',bars(30,121,[14,14,98,14],52),bars(263,121,[35,35,35,35],52,G),say(352,58,'Σ = 20')),
 cap('重复节拍叠加在持续音上','Repeated beats over a sustained tone',wave(25,73,426,260,i=>9*S(i*.87)+49*E(-(i%52)/9)*S(i*2.4),G),rep(5,i=>dot(26+85.4*i,18,4,R))),
 cap('短时冲击在多个频带同时出现','A transient spans several frequency bands',rep(28,i=>rep(105,j=>{
   const v=.12+.06*C(i*j)+.53*E(-((i-21)**2)/3)+.85*E(-((j-56)**2)/5)+.18*E(-((i-13-S(j*.2))**2)/4)
   return box(40+j*4,10+i*4,4.1,4.1,'hsl('+(226-187*v)+' 68% '+(17+51*v)+'%)',0)
 })),say(24,24,'f'),say(457,138,'t')),
 cap('同一专辑的多首曲目共享一张封面','Several recordings share one album cover',box(37,19,105,105,D),dot(90,71,42,B),dot(90,71,15,Y),dot(90,71,5,W),rep(3,i=>[line(142,72,213,29+42*i,L),wave(213,29+i*42,231,87,j=>12*S(j*(.28+i*.6))*C(j*.12),[B,G,R][i])]))],
 'earth-climate-time-series':()=>[
 cap('同样的五日总量，两种降水过程','Two distributions of the same five-day rainfall',bars(31,113,[19,19,19,19,19],40),bars(262,113,[0,0,95,0,0],40),rep(10,i=>say(46+(i%5)*40+(i>=5?231:0),133,i%5+1)),line(23,114,451,114,D)),
 cap('两地的返青和收获日期错开','Shifted growing seasons',rep(2,k=>wave(28,119,419,126,i=>96*E(-(((i-42-38*k)/28)**4)),k?Y:G,4)),say(112,26,'A'),say(338,26,'B')),
 cap('降水事件跨越统计窗口','A rain event spans a window boundary',box(236,15,194,113,L),bars(45,115,[2,4,5,14,54,88,78,53,13,3,2,5],32),line(236,14,236,129,R,3)),
 cap('跨越公历年的生长季','Growing season across a calendar boundary',line(42,93,442,93,D),line(236,24,236,117,R),box(101,51,281,26,G),say(130,126,'Y − 1'),say(348,126,'Y'),say(238,69,pair('生长季','Growing season'),W))],
 spectrum:()=>[
 cap('峰在分箱边界附近发生小幅移动','A narrow peak crosses a bin boundary',rep(5,i=>line(47+96*i,20,47+96*i,121,L)),rep(2,k=>wave(47,119,384,140,i=>99*E(-((i-66-k*7)**2)/16),k?R:B))),
 cap('同一组谱线向长波端整体移动','A group of lines shifts to longer wavelengths',rep(2,i=>[box(25,17+i*65,430,42,D),...[51,105,111,191,273,385].map((x,j)=>line(x+i*36,21+i*65,x+i*36,55+i*65,[B,G,G,Y,R,'#f89b8b'][j],4))])),
 cap('窄峰在宽区间内只留下一个积分值','Wide bins merge neighbouring peaks',wave(30,114,211,90,i=>74*E(-((i-31)**2)/27)+93*E(-((i-47)**2)/32)),path('M263 76H300l-8 -6m8 6-8 6'),bars(321,114,[7,102,4],42,G)),
 cap('一次光谱曝光对应光变过程中的一个时间窗','One exposure along a light curve',box(264,13,32,112,'#fce2a3'),wave(22,76,437,122,i=>38*S(i*.17)+10*C(i*.34)),line(279,20,279,116,R))],
 'neural-signal':()=>[
 cap('刺激后的快速反应与延迟反应','Fast and delayed responses to one stimulus',line(143,13,143,130,R),wave(38,109,402,110,i=>87*E(-((i-39)**2)/44)+4*S(i)),wave(38,112,402,110,i=>69*E(-((i-82)**2)/431),G),say(106,26,'t = 0')),
 cap('将三次试验的刺激时刻对齐','Align trials at a stimulus',rep(3,j=>wave(40,39+42*j,392,105,i=>17*E(-((i-54-j)**2)/39)+5*S(i*.6+j),[B,G,D][j])),line(199,7,199,137,R)),
 cap('刺激前的均值作为基线','Pre-stimulus baseline subtraction',box(25,33,136,78,L),line(26,89,454,89,D),wave(26,90,427,132,i=>66*E(-((i-82)**2)/210)+6*S(i*.83)),path('M331 23v65m-6 -6 6 6 6 -6',R),say(369,57,'Δ = 6')),
 cap('同一任务分别记录电活动和血氧变化','Electrical and haemodynamic recordings',dot(105,72,53,L),rep(8,i=>dot(105+41*S(i*.785),72+41*C(i*.785),6,i%2?G:B)),wave(183,41,268,160,i=>13*S(i*.75)*S(i*.15)),wave(183,117,268,88,i=>39*E(-((i-50)**2)/252),G))],
 skeleton:()=>[
 cap('手腕相对于肩关节的往返轨迹','Wrist trajectory relative to the shoulder',dot(118,31,17,D),path('M118 49V127M66 114L92 60H147L188 94',D,'none',5),dot(147,60,6,R),rep(5,i=>[line(188,94,184+i*14,19+i*9,L),dot(184+i*14,19+i*9,5,G)]),path('M297 103L336 65 374 24 413 65 450 103',G)),
 cap('起立时髋、膝、踝的位置变化','Hip, knee and ankle during standing',rep(3,i=>move(79+i*158,120,[
   path('M-54 -72V-34H-5V0M-54 -34V0','#90adbf','none',4),line(-62,1,59,1,D,1),
   path(['M-19 -61L-28 -38L15 -37L20 -4H35','M-1 -77L-10 -51L22 -36L20 -4H35','M17 -94L16 -67L18 -36L20 -4H35'][i],D,'none',8),
   path(['M-19 -61L2 -41H19','M-1 -77L14 -63L35 -54','M17 -94L23 -74L26 -57'][i],B,'none',6),
   dot([-16,3,17][i],[-74,-90,-108][i],10,D),
   pts([[20,-4],[[15,22,18][i],i?-36:-37],[[-28,-38],[-10,-51],[16,-67]][i]],R,4)
 ]))),
 cap('一条骨向量和两个时刻的位移','Bone vector and displacement',path('M87 115L187 51 267 101M187 51L385 32',D,'none',4),path('M267 101L385 32l-12 -1m12 1-5 11',R),pts([[87,115],[187,51],[267,101],[385,32]],B,6),say(312,109,'Δt',R)),
 cap('不同摄像机观察同一姿态','One pose seen from several cameras',dot(240,50,10,D),path('M240 60V91L215 119M240 91L255 116M208 82L240 67 265 39',D,'none',4),...[52,405].map((x,i)=>[box(x,i?28:82,27,21,B),line(x+13,i?39:93,210,34,G,1),line(x+13,i?39:93,265,121,G,1)]))],
 'light-curve':()=>[
 cap('观测值相同，真实时间间隔却不同','The same values on two observing schedules',...[[1,2,3,4,5],[1,2,8,11,12]].map((a,k)=>[line(25,61+k*69,454,61+k*69,L),...a.map((v,i)=>dot(25+v*34,17+27*(i%2)+k*69,6,k?G:B))])),
 cap('主食与次食形成深浅交替的低谷','Alternating deep and shallow eclipses',wave(22,26,436,180,i=>-(i%90<45?86:42)*E(-((i%45-22)**2)/31),B,2.5),
 rep(4,i=>move(76+i*109,55,[dot(i%2?4:0,0,i%2?6:10,i%2?R:Y),dot(i%2?0:4,0,i%2?10:6,i%2?Y:R),say(0,i%2?42:78,i%2?'B':'A')]))),
 cap('候选周期上的相位折叠','Measurements folded onto a candidate period',rep(3,j=>rep(18,i=>dot(41+i*22+j*6,65-41*S((i+j*.23)*.35)+4*C(i+j),3.3,[B,R,G][j]))),line(32,119,451,119,D),say(37,136,0),say(440,136,1)),
 cap('不同滤光片在不同日期取得观测','Filters observed on different dates',rep(3,j=>[say(39,30+j*43,'gri'[j]),rep(12,i=>line(70+i*33,17+j*43,70+i*33,31+j*43,L)),rep(5,i=>dot(70+((i*5+j*4)%12)*33,24+j*43,6,[G,R,B][j]))]))],

 attributes:()=>[
 cap('编号改变，类别本身没有变化','A permutation of category codes',...[R,B,G].map((c,i)=>[dot(116+i*124,26,16,c),dot(116+((i+1)%3)*124,114,16,c),line(116+i*124,45,116+((i+1)%3)*124,95,c),say(87+i*124,31,i+1),say(87+i*124,119,i+1)])),
 cap('预测时只能看到当日之前的字段','A time cutoff limits visible fields',box(32,23,225,86,L),line(256,11,256,130,R),say(141,50,pair('上架价格','Initial price')),say(360,50,pair('后续评论','Later reviews')),...[72,143,213,286,358,430].map(x=>dot(x,84,8,x<256?B:'#d3d8df')),line(320,70,401,97,R)),
 cap('三个无序类别的独热表示','One-hot vectors for three nominal values',rep(3,i=>[dot(146,32+i*40,11,[R,B,G][i]),rep(3,j=>[box(194+j*47,14+i*40,42,36,i===j?D:L),say(215+j*47,38+i*40,Number(i===j),i===j?W:D)])])),
 cap('一份属性记录可对应多张照片','One record links to several photographs',box(31,49,118,42,D),say(90,76,'ID 028',W),rep(3,i=>[path('M149 70L'+(240+i*86)+' 98',B),move(211+i*86,31,[box(0,0,63,63,L),dot(17,15,7,Y),path('M4 55L24 31 35 42 47 23 59 55Z',G,G)])]))],
 'auditory-spike-stream':()=>[
 cap('两个频率通道先后触发','Early and late auditory spikes',...[0,1].map(j=>[line(45,53+j*64,448,53+j*64,D),...[0,1,2,3,4,5,6,7].map(i=>line(j?466-[66,83,97,116,158,197,212,308][i]:[66,83,97,116,158,197,212,308][i],20+j*64,j?466-[66,83,97,116,158,197,212,308][i]:[66,83,97,116,158,197,212,308][i],53+j*64,j?G:B,3))]),rep(3,i=>line(145+i*101,12,145+i*101,130,L))),
 cap('短暂的同步触发与持续放电','Synchronous onset and sustained firing',rep(8,i=>[line(39,17+i*16,443,17+i*16,L,1),dot(83+3*S(i),17+i*16,3,B),rep(9,j=>dot(155+29*j+16*C(j*i),17+i*16,2.6,G))])),
 cap('逐窗计数后，上下两路总数相同','Windowed counts with equal channel totals',bars(81,71,[52,39,13,0],63),rep(4,i=>box(81+i*63,75,47,13*i,G)),line(54,73,355,73,D),say(385,49,'Σ 8'),say(385,109,'Σ 8')),
 cap('同一个数字类别并不意味着同时采集','Shared labels do not imply a shared clock',say(95,91,3,D,77),rep(46,i=>line(267+i*4,74-32*S(i*.18)**2,267+i*4,74+32*S(i*.18)**2,G,1)),say(205,78,'≠ t',R,23))],
 'visual-event-stream':()=>[
 cap('移动暗条的前后缘产生相反极性','Opposite polarity at the two edges of a moving bar',rep(3,i=>[box(75+i*92,12+i*43,126,35,D),rep(4,j=>[dot(66+i*92,17+i*43+j*8,3,B),dot(210+i*92,17+i*43+j*8,3,R)])]),path('M323 26h90l-9 -7m9 7-9 7')),
 cap('移动轨迹与全场闪光的时间分布不同','A moving edge and a simultaneous flash',rep(52,i=>[dot(42+i*3,117-i*1.8+5*C(i),3,G),dot(261+i*3.7,70+4*S(i*4),3,R)]),path('M30 13V127H207M251 13V127H461',D)),
 cap('相反极性的事件分层累积','Separate planes for the two polarities',...[0,1].map(j=>[grid(61+j*215,17,5,7,21,(r,c)=>c===r+j?(j?R:B):L),say(42+j*215,78,j?'−':'+',D,24)])),
 cap('扫描经过静态笔画时产生的事件','Events triggered while scanning stationary strokes',path('M159 40Q209 8 243 40T221 71Q311 90 240 122H149',L,'none',19),line(201,9,201,135,G),pts([[201,20],[201,32],[201,113],[201,129]],R,5),path('M311 71h94l-9 -7m9 7-9 7',G))],
 smiles:()=>[
 cap('从两端读取相同的乙醇连接','Reading ethanol from either end',path('M84 65L233 100 379 65',D,'none',4),...['C','C','O'].map((v,i)=>[dot(84+i*148,i===1?99:65,22,i===2?R:B),say(84+i*148,i===1?105:71,v,W,20)]),path('M63 22H399l-10 -7M399 130H63l10 7',G)),
 cap('支链和直链的氧原子有不同的邻居','Oxygen has different neighbours in branched and linear structures',path('M44 89H188M116 89V32M258 89H438',D,'none',4),pts([[44,89],[116,89],[188,89],[258,89],[318,89],[438,89]],B,13),pts([[116,32],[378,89]],R,14),say(115,128,'CC(O)C'),say(347,128,'CCOC')),
 cap('环编号连接字符串中分开的两个位置','Ring digits reconnect distant tokens',say(108,79,'C1CCCCC1',D,20),path('M72 58Q112 -8 152 58',R),path('M298 37L357 13 416 37V105L357 131 298 105Z',B),line(298,37,298,105,R,5)),
 cap('一个化合物可以匹配多个蛋白','One compound paired with several proteins',path('M62 49L104 27 146 49V92L104 114 62 92Z',G),rep(3,j=>[line(146,71,287,27+45*j,L),wave(288,26+45*j,137,58,i=>14*S(i*.3+j)*C(i*.12),[R,B,G][j],4)]))],
 'protein-sequence':()=>[
 cap('一次替换影响三个重叠窗口','Three overlapping windows include the same substitution',...['M','A','G','L','T'].map((v,i)=>[dot(90+i*75,91,20,i===2?R:D),say(90+i*75,97,v,W)]),rep(3,i=>path('M'+(71+i*75)+' '+(27+14*i)+'v-7h188v7',[B,G,Y][i]))),
 cap('折叠后远距离残基靠近','Distant residues become neighbours after folding',path('M49 109C83 -25 226 6 201 94S419 124 384 45Q330 -12 228 85',B,'none',5),dot(201,94,10,R),dot(228,85,10,Y),line(207,92,221,87,D)),
 cap('重叠窗口在同一个残基位置合并','Merge overlapping residue windows',rep(12,i=>dot(42+i*36,71,7,i>=4&&i<8?R:L)),box(32,19,275,23,B),box(176,99,275,23,G),path('M176 42V99M307 42V99',R)),
 cap('局部结构域与整条链的覆盖范围','Domain coverage along a full chain',box(38,31,404,28,L),box(167,31,132,28,G),box(167,95,132,17,G),path('M167 62V91M299 62V91',D),say(237,133,pair('结构域','Domain')))],
 'molecular-fingerprint':()=>[
 cap('两组指纹的交集只有第一位和第四位','Only bits one and four overlap',dot(190,72,65,'#4280bb99'),dot(278,72,65,'#1a9b8599'),say(160,79,3),say(234,79,'1, 4',D,19),say(312,79,2),say(411,79,'5, 6',D)),
 cap('共同为零的位置不进入并集','Shared absent bits do not enlarge the union',rep(15,i=>[dot(37+i*29,49,10,[0,2,3].includes(i)?B:L),dot(37+i*29,85,10,[0,1,3].includes(i)?G:L)]),path('M21 26V18H140V26M21 108v8h119v-8',D)),
 cap('圆形邻域从中心原子向外逐层扩大','Successive shells around a central atom',dot(232,72,70,L),dot(232,72,41,'#9acdbf'),rep(3,i=>move(232,72,[line(0,0,32*S(i*2.1),32*C(i*2.1),D),dot(32*S(i*2.1),32*C(i*2.1),7,G),line(32*S(i*2.1),32*C(i*2.1),60*S(i*2.1+.3),60*C(i*2.1+.3),D),dot(60*S(i*2.1+.3),60*C(i*2.1+.3),6,B)])),dot(232,72,9,R),say(106,77,'r = 0, 1, 2')),
 cap('固定一种分子，比较不同细胞系','One molecule across several cell lines',grid(160,16,4,6,28,(i,j)=>j===2?[G,Y,R,B][i]:L),say(94,76,pair('细胞系','Cell lines')),line(230,8,230,134,D,1),say(395,75,pair('同一药物','One drug')))],
 '3d-molecular-structure':()=>[
 cap('整体平移不改变原子间距','Translation preserves all pairwise distances',rep(2,j=>move(55+j*100,37+j*69,[line(0,0,245,0,D,4),dot(0,0,13,B),dot(98,0,18,G),dot(245,0,10,R),say(47,-13,2),say(173,-13,3)]))),
 cap('单键转动改变末端距离','Bond rotation changes the distance between ends',path('M70 29L159 90 268 44 373 116M268 44L390 29',D,'none',4),line(70,29,390,29,G),line(70,29,373,116,R),pts([[70,29],[159,90],[268,44],[373,116],[390,29]],B,9)),
 cap('距离矩阵关于主对角线对称','Symmetry of a distance matrix',rep(3,i=>rep(3,j=>[box(169+j*46,9+i*42,44,40,i===j?L:B),say(191+j*46,34+i*42,Math.abs([1,3,6][i]-[1,3,6][j]),i===j?D:W)]))),
 cap('同一分子可以对应多个构象','Several conformations of one molecule',rep(3,i=>move(36+i*150,79,[path('M0 0L39 -34 75 0 113 '+(-43+i*42),D,'none',4),pts([[0,0],[39,-34],[75,0],[113,-43+i*42]],i===1?G:B,9)])))],
 'crystal-structure':()=>[
 cap('跨过晶胞边界的近邻','Nearest neighbours across a periodic edge',box(90,17,300,107,L),rep(2,j=>[line(27,50+j*46,451,50+j*46,D),...[.05,.95].map(x=>dot(90+300*(j?.4+x*.2:x),50+j*46,8,B))]),pts([[75,50],[405,50]],G,8),path('M75 32v-7h30v7M375 32v-7h30v7',R)),
 cap('相同元素可以形成不同的配位图案','Different coordination around the same element',...[4,6].map((count,j)=>move(117+j*236,72,[rep(count,i=>[line(0,0,51*S(i*6.283/count),51*C(i*6.283/count),D),dot(51*S(i*6.283/count),51*C(i*6.283/count),11,B)]),dot(0,0,14,Y)]))),
 cap('在相邻单元中寻找截断半径内的原子','A radius search includes neighbouring cells',grid(117,9,3,6,42,()=>L),dot(244,71,55,'#86c9ae99'),rep(18,i=>dot(138+i%6*42,30+Math.floor(i/6)*42,6,Math.hypot(i%6-2.5,Math.floor(i/6)-1)<1.33?G:B)),dot(244,71,9,R)),
 cap('重复平移同一组晶格向量','Lattice vectors tile space',rep(3,i=>rep(2,j=>move(61+i*105+j*25,119-j*47,[path('M0 0L25 -47H130L105 0Z',B),dot(63,-23,7,G),dot(0,0,5,D)]))),path('M61 119H166l-9 -6M61 119L86 72l-10 5',R,'none',3))]
 }
 return pages[slug]()[index-1]
}
