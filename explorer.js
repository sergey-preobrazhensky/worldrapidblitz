// Each branch contains only games that followed this exact move order.
function bindExplorer(d){
 const box=document.querySelector('.explorer-body')
 if(!box)return
 const extraNames={
  "Lion Defense": "Защита льва",
  "Center Game Accepted": "Принятый центральный дебют",
  "Elephant Gambit": "Слоновый гамбит",
  "Czech Defense": "Чешская защита",
  "Blumenfeld Countergambit": "Контргамбит Блюменфельда",
  "Mexican Defense": "Мексиканская защита",
  "Van Geet Opening": "Дебют Ван Гета",
  "Mieses Opening": "Дебют Мизеса",
  "Colle System": "Система Колле",
  "Robatsch Defense": "Защита Робача",
  "Latvian Gambit": "Латышский гамбит",
  "Danish Gambit Declined": "Отказанный северный гамбит",
  "Danish Gambit": "Северный гамбит",
  "Van't Kruijs Opening": "Дебют Ван Круйса",
  "Grob Opening": "Атака Гроба"
}
 const games=Object.values(d.openings).flat()
 const build=([san,uci,name,branches,ends])=>{
  const children=branches.map(build).sort((a,b)=>b.list.length-a.list.length)
  const list=ends.map(i=>games[i]).concat(children.flatMap(c=>c.list))
  const results=['1-0','1/2-1/2','0-1'].map(result=>list.filter(g=>g.result===result).length)
  return {san,uci,name,children,list,results}
 }
 const root=build(d.tree)
 let path=[root],future=[],flip=false,selected=''
 let order=0, moves=[]
 const points=c=>c.results[0]+c.results[1]/2
 const score=c=>points(c)/c.list.length
 const scores=c=>`<span class="tree-scores"><span>♔ ${pct(points(c),c.list.length)}</span><span>♚ ${pct(c.list.length-points(c),c.list.length)}</span></span>`
 const pct=(n,total)=>Number((100*n/total).toFixed(1)).toLocaleString(english?'en':'ru')+'%'
 const label=t('Белые · Ничья · Чёрные','White · Draw · Black')
 const stats=c=>`<span class="outcomes"><span class="ratios">${c.results.map(n=>'<span>'+pct(n,c.list.length)+'</span>').join('')}</span><span class="bars">${c.results.map(n=>'<i style="flex:'+n+'"></i>').join('')}</span></span>`
 const keys='abcdefgh'
 const xy=s=>[keys.indexOf(s[0]),8-Number(s[1])].map(n=>flip?7-n:n)
 function draw(){
  const node=path.at(-1),ply=path.length-1
  const coord=i=>keys[i%8]+(8-Math.floor(i/8))
  const pos={}
  Array.from('rnbqkbnrpppppppp' + '.'.repeat(32)+'PPPPPPPPRNBQKBNR').forEach((p,i)=>pos[coord(i)]=p)
  for(const {uci} of path.slice(1)){
   const a=uci.slice(0,2),b=uci.slice(2,4),p=pos[a]
   if(p.toLowerCase()==='p'&&a[0]!==b[0]&&pos[b]==='.')pos[b[0]+a[1]]='.'
   if(p.toLowerCase()==='k'&&Math.abs(xy(a)[0]-xy(b)[0])===2){
    const short=b[0]==='g',rook=(short?'h':'a')+a[1]
    pos[(short?'f':'d')+a[1]]=pos[rook];pos[rook]='.'
   }
   pos[b]=uci[4]?(p==='P'?uci[4].toUpperCase():uci[4]):p
   pos[a]='.'
  }
  const count=node.list.length
  moves=node.children.slice()
  if(order)moves.sort((a,b)=>order*(score(b)-score(a)))
  const cells=Array.from({length:64},(_,i)=>{
   const sq=coord(flip?63-i:i),p=pos[sq],glyph='♚♛♜♝♞♟'['kqrbnp'.indexOf(p.toLowerCase())]
   const active=moves.some(c=>c.uci.startsWith(sq)||c.uci.slice(2,4)===sq)
   return `<span data-square="${sq}" class="${(i%8+Math.floor(i/8))%2?'dark':''} ${node.uci.includes(sq)?'last':''} ${selected===sq?'picked':''} ${active?'playable':''} ${p===p.toUpperCase()?'ivory':''}">${glyph?glyph+'︎':''}${i%8?'':'<small>'+sq[1]+'</small>'}${i<56?'':'<small>'+sq[0]+'</small>'}</span>`
  }).join('')
  const arrows=moves.map((c,i)=>{
   const [x,y]=xy(c.uci.slice(0,2)),[u,v]=xy(c.uci.slice(2,4))
   const angle=Math.atan2(v-y,u-x)*180/Math.PI
   const length=100*Math.hypot(u-x,v-y)-9,w=3+27*Math.sqrt(c.list.length/count),head=11+w
   return `<g data-arrow="${i}" class="${selected&&!c.uci.startsWith(selected)?'dim':''}" transform="translate(${50+100*x} ${50+100*y}) rotate(${angle})"><path d="M26 0 H${length-head+1}" stroke="currentColor" stroke-width="${w}"/><path d="M${length} 0 l-${head} ${head*.65} v-${head*1.3}Z" fill="currentColor"/></g>`
  }).reverse().join('')
  const title=path.filter(c=>c.name).at(-1)?.name
  const name=title?(english?openingEnglish[title]||title:extraNames[title]||title):t('Начальная позиция','Starting position')
  const turn=ply%2?t('Ход чёрных','Black to move'):t('Ход белых','White to move')
  const btn=(cmd,text,disabled=false)=>`<button data-cmd="${cmd}" ${disabled?'disabled':''}>${text}</button>`
  const ended=count-moves.reduce((n,c)=>n+c.list.length,0)
  box.innerHTML=`<div class="tree-layout">
   <div><div class="tree-board"><div class="mate-board">${cells}</div><svg viewBox="0 0 800 800" aria-hidden="true">${arrows}</svg></div>
   <div class="tree-tools">${btn('reset',t('В начало','Reset'),!ply)}${btn('back','←',!ply)}${btn('next','→',!future.length)}${btn('flip',t('Перевернуть','Flip'))}</div></div>
   <div class="tree-panel"><div class="line"><strong>${name}</strong><span class="badge">${moves.length?turn:t('Конец ветки','End of line')}</span></div>
   <div class="tree-path">${ply?path.slice(1).map((c,i)=>btn(i+1,(i%2?'':(1+i/2)+'. ')+c.san+' <small>'+pct(c.list.length,path[i].list.length)+'</small>')).join(''):t('Выберите ход на доске или в таблице','Choose a move on the board or in the table')}</div>
   <div class="tree-row tree-labels"><span>${t('Ход','Move')}</span><span>${t('Доля','Share')}</span><span>${t('Партий','Games')}</span><span>${label}</span><button data-cmd="sort" title="${t('Очки белых и чёрных. Ничья даёт по пол-очка.','White and Black scores. Draws count as half a point each.')}">${t('% очков','Score %')} <b>${order===1?'♔ ↓':order===-1?'♚ ↓':'↕'}</b></button></div>
   <div class="tree-row tree-total"><b>Σ</b><b>100%</b><b>${count}</b>${stats(node)}${scores(node)}</div>
   <div class="tree-scroll">${moves.map((c,i)=>`<button class="tree-row" data-move="${i}"><b>${c.san}</b><strong>${pct(c.list.length,count)}</strong><span>${c.list.length}</span>${stats(c)}${scores(c)}</button>`).join('')||'<p>'+t('Выберите предыдущий ход, чтобы посмотреть другие варианты.','Select an earlier move to explore other lines.')+'</p>'}</div>
   ${moves.length&&ended?'<small>'+t('Записей без следующего хода','Records without a next move')+' · '+ended+'</small>':''}
   <details class="tree-games"><summary>${t('Партии на Lichess','Games on Lichess')} · ${count}</summary><div></div></details></div></div>`
  const details=box.querySelector('details')
  details.ontoggle=()=>{
   if(!details.open||details.lastChild.childElementCount)return
   details.lastChild.innerHTML=[...node.list].sort((a,b)=>a.round-b.round).map(g=>`<a href="${g.url}" target="_blank" rel="noopener">${t('Тур ','Round ')}${g.round} · ${g.white} — ${g.black} · ${g.result} ↗</a>`).join('')
  }
  box.querySelectorAll('[data-move]').forEach(el=>{
   const arrow=box.querySelector('[data-arrow="'+el.dataset.move+'"]')
   el.onmouseenter=()=>arrow.classList.add('hot')
   el.onmouseleave=()=>arrow.classList.remove('hot')
  })
 }
 function act(cmd){
  if(cmd==='sort')order=order===0?1:order===1?-1:0
  else if(cmd==='flip')flip=!flip
  else if(cmd==='next'){if(future.length)path.push(future.pop())}
  else{
   const to=cmd==='reset'?0:cmd==='back'?Math.max(0,path.length-2):Number(cmd)
   while(path.length>to+1)future.push(path.pop())
  }
  selected='';draw()
 }
 box.onclick=e=>{
  const target=e.target.closest('[data-cmd],[data-move],[data-square]')
  if(!target)return
  const {cmd,move,square}=target.dataset
  if(cmd!==undefined){act(cmd);box.focus({preventScroll:true});return}
  const options=moves
  let choice=options[move]
  if(square){
   const matches=options.filter(c=>c.uci.slice(2,4)===square&&(!selected||c.uci.startsWith(selected)))
   if(matches.length===1)choice=matches[0]
   else {selected=square!==selected&&options.some(c=>c.uci.startsWith(square))?square:'';draw();return}
  }
  path.push(choice);future=[];selected='';draw();box.focus({preventScroll:true})
 }
 box.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();act(e.key==='ArrowLeft'?'back':'next');box.focus({preventScroll:true})}
 }
 draw()
}
