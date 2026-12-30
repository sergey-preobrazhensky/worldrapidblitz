const illustration=name=>`<img class="metric-art" src="illustrations/${name}.svg" width="46" height="46" alt="">`
let english=false
try{english=localStorage.getItem('wrbc-lang')==='en'}catch{}
const t=(ru,en)=>english?en:ru
function updateLanguage(){
 document.documentElement.lang=t('ru','en')
 document.title=t('Чемпионат мира 2026 · Рапид и блиц','World Rapid & Blitz Championships 2026')
 document.querySelector('h1').textContent=t('Чемпионат мира по рапиду и блицу 2026','World Rapid & Blitz Championships 2026')
 document.querySelector('.label').textContent=t('Стамбул, Турция  /  26–30 декабря 2026','Istanbul, Türkiye  /  26–30 December 2026')
 document.querySelector('header p').textContent=t('Результаты, призовые и статистика партий','Results, prizes and game statistics')
 document.querySelectorAll('.language button').forEach(button=>{
  button.setAttribute('aria-pressed',button.lang===document.documentElement.lang)
  button.onclick=()=>{
   if(button.lang===document.documentElement.lang)return
   english=button.lang==='en'
   try{localStorage.setItem('wrbc-lang',button.lang)}catch{}
   const expanded=document.querySelector('.openings>details')?.open
   const minimum=document.querySelector('#minimum')?.value
   const query=document.querySelector('.controls input')?.value
   const mode=Array.from(document.querySelectorAll('.controls button')).findIndex(b=>b.classList.contains('on'))
   show()
   if(expanded)document.querySelector('.openings>details').open=true
   if(minimum){
    const input=document.querySelector('#minimum')
    input.value=minimum
    input.oninput()
   }
   if(query){
    const search=document.querySelector('.controls input')
    search.value=query
    search.oninput()
   }
   document.querySelectorAll('.controls button')[mode]?.click()
  }
 })
}
const openingEnglish={
 "Сицилианская защита": "Sicilian Defense",
 "Английское начало": "English Opening",
 "Испанская партия": "Ruy Lopez",
 "Ферзевый гамбит": "Queen's Gambit",
 "Защита Каро — Канн": "Caro-Kann Defense",
 "Староиндийская защита": "King's Indian Defense",
 "Французская защита": "French Defense",
 "Итальянская партия": "Italian Game",
 "Защита Нимцовича": "Nimzo-Indian Defense",
 "Дебют Цукерторта": "Zukertort Opening",
 "Индийская защита": "Indian Defense",
 "Дебют ферзевых пешек": "Queen's Pawn Game",
 "Каталонское начало": "Catalan Opening",
 "Новоиндийская защита": "Queen's Indian Defense",
 "Староиндийское начало": "King's Indian Attack",
 "Защита Боголюбова": "Bogo-Indian Defense",
 "Дебют четырёх коней": "Four Knights Game",
 "Славянская защита": "Slav Defense",
 "Дебют Ларсена": "Nimzo-Larsen Attack",
 "Защита Филидора": "Philidor Defense",
 "Современная защита": "Modern Defense",
 "Голландская защита": "Dutch Defense",
 "Защита Пирца — Уфимцева": "Pirc Defense",
 "Дебют слона": "Bishop's Opening",
 "Русская партия": "Petrov's Defense",
 "Атака Тромповского": "Trompowsky Attack",
 "Шотландская партия": "Scotch Game",
 "Защита Грюнфельда": "Grünfeld Defense",
 "Венская партия": "Vienna Game",
 "Система Раппорта — Джобавы": "Rapport-Jobava System",
 "Атака Торре": "Torre Attack",
 "Старая индийская защита": "Old Indian Defense",
 "Защита Бенони": "Benoni Defense",
 "Волжский гамбит": "Benko Gambit",
 "Восточноиндийская защита": "East Indian Defense",
 "Английская защита": "English Defense",
 "Дебют Рети": "Réti Opening",
 "Дебют Бёрда": "Bird Opening",
 "Скандинавская защита": "Scandinavian Defense",
 "Защита Алехина": "Alekhine Defense",
 "Дебют Нимцовича": "Nimzowitsch Defense",
 "Дебют Рубинштейна": "Rubinstein Opening",
 "Система Юсупова — Рубинштейна": "Yusupov-Rubinstein System",
 "Защита Святого Георгия": "St. George Defense",
 "Псевдоновоиндийская защита": "Pseudo Queen's Indian Defense",
 "Дебют королевских пешек": "King's Pawn Game",
 "Защита кенгуру": "Kangaroo Defense",
 "Дебют Понциани": "Ponziani Opening",
 "Защита «Крыса»": "Rat Defense",
 "Дебют королевского коня": "King's Knight Opening",
 "Лондонская система": "London System",
 "Защита Горвица": "Horwitz Defense",
 "Дебют трёх коней": "Three Knights Opening",
 "Защита Уэйда": "Wade Defense",
 "Центральный дебют": "Center Game",
 "Венгерское начало": "Hungarian Opening",
 "Не определён": "Unclassified"
}
const names=['Rapid Open','Rapid Women','Blitz Open','Blitz Women']
const keys=names.map(x=>x.toLowerCase().replace(' ','-'))
const money=v=>english?'€'+v.toLocaleString('en-GB',{maximumFractionDigits:2}):v.toLocaleString(t('ru-RU','en-GB'),{maximumFractionDigits:2})+' €'
const ratedName=({name,elo})=>elo?`${name} <span class="opp-rating">(${elo})</span>`:name
function ratedOpponent(players,player,game){
 const rank=parseInt(player.rounds[game.round-1],10)
 const opponent=players[rank-1]
 return opponent?.name===game.opponent?ratedName(opponent):game.opponent
}
const profile=p=>'<a href="'+p.card+'" target="_blank" rel="noopener">'+ratedName(p)+'</a>'
const repeat=(n,val)=>Array(n).fill(val)
function ratingGap(n){
 const unit={one:'пункт',few:'пункта',many:'пунктов'}[new Intl.PluralRules('ru').select(n)]
 return t(`Разница в рейтинге ${n} ${unit}`,`Rating gap of ${n} ${n===1?'point':'points'}`)
}
function moveCount(n){
 const unit={one:'ход',few:'хода',many:'ходов'}[new Intl.PluralRules('ru').select(n)]
 return n+' '+t(unit,n===1?'move':'moves')
}
function age(year){
 if(!year)return '—'
 const years=2026-year
 const unit={one:'год',few:'года',many:'лет'}[new Intl.PluralRules('ru').select(years)]
 return years+' '+t(unit,years===1?'year':'years')
}
function bindOpeningSort(){
 const headers=document.querySelectorAll('.headings button')
 const rows=Array.from(document.querySelectorAll('.openings .family'),el=>{
  const [count,white,draw,black]=el.dataset.stats.split(',').map(Number)
  const name=el.querySelector('strong').textContent
  return {el,name,values:[name,count,count,white,draw,black,(white+draw/2)/count,(black+draw/2)/count]}
 })
 const parent=rows[0]?.el.parentElement
 const minimum=document.querySelector('#minimum')
 const status=document.querySelector('#opening-status')
 minimum.oninput=()=>{
  const limit=Math.max(1,Math.ceil(minimum.valueAsNumber||1))
  let visible=0
  for(const row of rows){
   row.el.hidden=row.values[1]<limit
   if(!row.el.hidden)visible++
  }
  status.textContent=visible?t(`Показано ${visible} из ${rows.length}`,`Showing ${visible} of ${rows.length}`):t('Нет подходящих дебютов','No matching openings')
 }
 minimum.oninput()
 let column=1,dir=-1
 function mark(){
  headers.forEach((button,i)=>{
   const active=i===column
   button.dataset.arrow=active?(dir===1?'↑':'↓'):'↕'
   button.setAttribute('aria-label',button.textContent+(active?(dir===1?t(', по возрастанию',', ascending'):t(', по убыванию',', descending')):t(', сортировать',', sort')))
  })
 }
 mark()
 headers.forEach((button,i)=>button.onclick=()=>{
  dir=i===column?-dir:(i===0?1:-1)
  column=i
  rows.sort((a,b)=>{
   const diff=i===0?a.name.localeCompare(b.name,document.documentElement.lang):a.values[i]-b.values[i]
   return dir*diff||b.values[1]-a.values[1]||a.name.localeCompare(b.name,document.documentElement.lang)
  })
  for(const row of rows)parent.append(row.el)
  mark()
 })
}
function openingStats(d){
 const total=d.games[0]
 const pct=(points,n=total)=>(100*points/n).toFixed(1).replace('.',t(',','.'))+' %'
 const rows=Object.entries(d.openings).map(([name,games])=>{
  const count=games.length
  const white=games.filter(g=>g.result==='1-0').length
  const black=games.filter(g=>g.result==='0-1').length
  return {name:english?(openingEnglish[name]||name):name,games,count,white,black,draw:count-white-black}
 }).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,document.documentElement.lang))
 const top=rows[0]
 function opening(r){
  const games=r.games.slice().sort((a,b)=>a.round-b.round||a.white.localeCompare(b.white))
  return `<details class="family" data-stats="${r.count},${r.white},${r.draw},${r.black}">
   <summary class="opening-row"><strong>${r.name}<i style="width:${100*r.count/top.count}%"></i></strong>
   <b>${r.count}</b><span>${pct(r.count)}</span><span>${r.white}</span><span>${r.draw}</span><span>${r.black}</span>
   <b>${pct(r.white+r.draw/2,r.count)}</b><b>${pct(r.black+r.draw/2,r.count)}</b></summary>
   <div class="opening-games">${games.map(g=>`<a href="${g.url}" target="_blank" rel="noopener"><span>${t(`Тур `,`Round `)}${g.round}</span><span>${g.white} — ${g.black}</span><b>${g.result==='1/2-1/2'?'½–½':g.result.replace('-','–')} ↗</b></a>`).join('')}</div>
  </details>`
 }
 return `<section class="openings"><details>
 <summary>${illustration('openings')}${t('Статистика дебютов','Opening statistics')}<span>${top.name} · ${top.count}${t(` из ${total} партий`,` of ${total} games`)} · ${pct(top.count)}</span></summary>
 <div class="intro">${t('Доля показывает, как часто встречался дебют. Процент очков каждого цвета рассчитан по партиям этого дебюта. Победа даёт 1 очко, ничья — ½. Варианты объединены.','Share shows how often the opening occurred. White and Black show the percentage of available points scored in that opening. A win earns 1 point and a draw ½. Variations are grouped together.')}<p>${t('Нажмите на дебют, чтобы увидеть партии на Lichess.','Select an opening to see the games and links to Lichess.')}</p></div>
 <div class="line intro"><label>${t('Минимум партий','Minimum games')} <input id="minimum" type="number" min="1" step="1" value="1" inputmode="numeric"></label><span id="opening-status" aria-live="polite"></span></div>
 <div class="opening-row headings"><button type="button">${t('Дебют','Opening')}</button><button type="button">${t('Партий','Games')}</button><button type="button">${t('Доля','Share')}</button><button type="button">1–0</button><button type="button">½–½</button><button type="button">0–1</button><button type="button">${t('Белые','White')}</button><button type="button">${t('Чёрные','Black')}</button></div>
 ${rows.map(opening).join('')}
 </details></section>`
}
function streakCard(d){
 if(!d.streaks?.length)return ''
 const count=d.streaks[0].games.length
 const unit={one:t('победа','win'),few:'победы',many:'побед'}[new Intl.PluralRules('ru').select(count)]
 const solo=new Set(d.streaks.map(s=>s.id)).size===1
 const rows=d.streaks.map(({id,games},index)=>{
  const player=d.players.find(p=>p.id===id)
  const links=games.map(g=>{
   const text=`<span>${t(`Тур `,`Round `)}${g.round} · ${ratedOpponent(d.players,player,g)}</span><strong>${g.white?t('Белыми','White'):t('Чёрными','Black')}${g.url?' ↗':''}</strong>`
   return g.url?`<a class="line" href="${g.url}">${text}</a>`:`<div class="line">${text}</div>`
  }).join('')
  return solo?`${index===0?recordPlayer(player,true):''}<div class="stat">${links}</div>`:`<div class="stat"><strong>${profile(player)}</strong>${links}</div>`
 }).join('')
 return `<section class="pad lucky matador"><div class="line"><h2 class="illustrated">${illustration('streak')}${t('Самая длинная победная серия','Longest winning streak')}</h2></div>${rows}<div class="record-value">${count} ${t(unit+' подряд',count===1?'win':'wins in a row')}</div></section>`
}
function mateCard(players,received){
 const key=received?'matesReceived':'mates'
 const best=Math.max(0,...players.map(p=>p[key]?.length||0))
 if(!best)return ''
 const leaders=players.filter(p=>p[key]?.length===best)
 const rows=leaders.map(p=>{
  const links=p[key].slice().sort((a,b)=>a.round-b.round).map(g=>
   `<a class="line" href="${g.url}"><span>${t(`Тур `,`Round `)}${g.round} · ${ratedOpponent(players,p,g)}</span><strong>${g.move} ↗</strong></a>`
  ).join('')
  return `<div class="stat"><strong>${profile(p)}</strong>${links}</div>`
 }).join('')
 return `<section class="pad lucky matador"><div class="line"><h2 class="illustrated">${illustration(received?'fallen':'matador')}${received?t('Больше всего полученных матов','Most times checkmated'):t('Матадор','Matador')}</h2><strong>${best} ${english?(best===1?'checkmate':'checkmates'):{one:'мат',few:'мата',many:'матов'}[new Intl.PluralRules('ru').select(best)]}${leaders.length>1?t(' у каждого',' each'):''}</strong></div>${rows}</section>`
}
function turnaroundCard(d,missed){
 const key=missed?'misses':'escapes'
 const result=missed?'loss':'win'
 const threshold=missed?t('Для белых порог +5,00 и выше, для чёрных −5,00 и ниже. Учитываем и упущенный форсированный мат.','White reached +5.00 or higher, or Black reached −5.00 or lower. Missed forced mates also count.'):t('Для белых порог −5,00 и ниже, для чёрных +5,00 и выше. Форсированный мат в пользу соперника тоже учитываем.','White faced −5.00 or lower, or Black faced +5.00 or higher. Escaping a forced mate also counts.')
 const decisiveCount=p=>p[key].filter(g=>g[result]).length
 const ranked=d.players.filter(p=>p[key]?.length).sort((a,b)=>
  b[key].length-a[key].length || decisiveCount(b)-decisiveCount(a)
 )
 const best=ranked[0]?.[key].length||0
 const leaders=ranked.filter(p=>p[key].length===best)
 function row(p){
  const decisive=decisiveCount(p)
  const links=p[key].slice().sort((a,b)=>a.round-b.round).map(g=>{
   const score=g.score.startsWith('#')?t('мат в ','mate in ')+Math.abs(Number(g.score.slice(1))):(Number(g.score)<0?'−':'+')+Math.abs(Number(g.score)).toFixed(2).replace('.',t(',','.'))
   return `<a class="game" href="${g.url}"><strong>${g.round}. ${ratedOpponent(d.players,p,g)} ↗</strong><br>${g.white?t('Белыми','White'):t('Чёрными','Black')} · ${g[result]?(missed?t('поражение','loss'):t('победа','win')):t('ничья','draw')}<br>${t(`После ${g.move}`,`After ${g.move}`)} · ${score}</a>`
  }).join('')
  return `<details class="escape"><summary>${leaders.length===1&&p===leaders[0]?t('Партии','Games'):ratedName(p)} · ${p[key].length}<div class="muted">${missed?t('Поражения','Losses'):t('Победы','Wins')} — ${decisive} · ${t(`Ничьи —`,`Draws —`)} ${p[key].length-decisive}</div></summary>${links}</details>`
 }
 return `<section class="pad lucky"><h2 class="illustrated">${illustration(missed?'missed':'escape')}${missed?t('Транжира','The Squanderer'):t('Фартовый халявщик','The Great Escape')}</h2>
 <p>${missed?t('Ничьи и поражения в партиях, где игрок имел преимущество не менее 5 пешек.','Draws and losses after holding an advantage of at least five pawns.'):t('Победы и ничьи после преимущества соперника в 5 пешек или больше.','Wins and draws after the opponent held an advantage of at least five pawns.')}</p>
 ${leaders.length===1?recordPlayer(leaders[0],true):''}
 ${leaders.map(row).join('')||t('<p>Пока нет таких партий.</p>','<p>No qualifying games yet.</p>')}
 ${ranked.length>leaders.length?`<details class="others"><summary>${t(`Остальные игроки ·`,`Other players ·`)} ${ranked.length-leaders.length}</summary>${ranked.slice(leaders.length).map(row).join('')}</details>`:''}
 <details class="others"><summary>${t(`Как считаем `,`How we count `)}${missed?t('упущенные победы','missed wins'):t('спасения','escapes')}</summary><p>${threshold}</p><p>${t(`Каждую партию считаем один раз для каждого игрока. При ничьей в список могут попасть оба соперника. Раскройте имя, чтобы увидеть ход с `,`Each game counts once per player. Both players can qualify in a draw. Select a player to see the position with the `)}${missed?t('лучшей','best'):t('худшей','worst')}${t(` оценкой и ссылку на партию.`,` evaluation and a link to the game.`)}</p></details></section>`
}
function eloChange(value){
 if(!Number.isFinite(value))return '—'
 const signed=value.toLocaleString(t('ru-RU','en-GB'),{signDisplay:'exceptZero',minimumFractionDigits:1,maximumFractionDigits:2})
 return `<b class="elo-change ${value>0?'gain':value<0?'loss':''}">${signed}</b>`
}
function bindPlayerGames(d){
 const games=new Map()
 for(const [family,list] of Object.entries(d.openings)){
  const opening=english?(openingEnglish[family]||family):family
  for(const g of list)games.set([g.round,g.whiteId,g.blackId].join('/'),{opening,url:g.url})
 }
 const tbody=document.querySelector('tbody')
 tbody.onclick=event=>{
  const button=event.target.closest('.player-toggle')
  if(!button)return
  const tr=button.closest('tr')
  if(button.getAttribute('aria-expanded')==='true'){
   tr.nextElementSibling.remove()
   button.setAttribute('aria-expanded','false')
   return
  }
  const player=d.players[Number(button.dataset.rank)-1]
  if(event.isTrusted)trackAction('player/'+player.id,player.name)
  const results={'1':t('Победа','Win'),'0':t('Поражение','Loss'),'½':t('Ничья','Draw'),'+':t('Тех. победа','Forfeit win'),'-':t('Тех. поражение','Forfeit loss')}
  const rows=player.rounds.map((entry,i)=>{
   const round=i+1
   const match=entry.match(/^(\d+)([wb])([10½+-])$/)
   if(!match)return `<div class="personal-row"><b>${round}</b><span class="bye">${t('Без соперника','No opponent')} · ${entry==='-1'?'1':'0'}</span></div>`
   const opponent=d.players[Number(match[1])-1]
   const white=match[2]==='w'
   const ids=white?[player.id,opponent.id]:[opponent.id,player.id]
   const game=games.get([round,...ids].join('/'))
   return `<div class="personal-row"><b>${round}</b><strong>${opponent.name} <span class="opp-rating">(${opponent.elo})</span></strong><span>${white?t('Белые','White'):t('Чёрные','Black')}</span><span>${game?.opening||'—'}</span><span>${results[match[3]]}</span><span class="game-change">${eloChange(player.changes[i])}</span>${game?`<a href="${game.url}" target="_blank" rel="noopener">Lichess ↗</a>`:'<span>—</span>'}</div>`
  }).join('')
  const count=r=>player.rounds.filter(v=>v.match(/[wb][10½]$/)&&v.endsWith(r)).length
  tr.insertAdjacentHTML('afterend',`<tr class="personal"><td colspan="${d.simulation?9:8}"><div class="line"><b>${t('Победы','Wins')} — ${count('1')} · ${t('Ничьи','Draws')} — ${count('½')} · ${t('Поражения','Losses')} — ${count('0')}</b><a href="${player.card}" target="_blank" rel="noopener">${t('Карточка на Chess-Results','Player details on Chess-Results')} ↗</a></div>
  <div class="line rating-summary"><span>${t('Стартовый рейтинг','Starting rating')} <b>${player.elo}</b></span><span>${t('Изменение Elo за турнир','Tournament Elo change')} ${eloChange(player.delta)}</span></div>
  <div class="personal-row personal-head"><span>№</span><span>${t('Соперник (Elo)','Opponent (Elo)')}</span><span>${t('Цвет','Color')}</span><span>${t('Дебют','Opening')}</span><span>${t('Результат','Result')}</span><span>Δ Elo</span><span>${t('Партия','Game')}</span></div>${rows}</td></tr>`)
  button.setAttribute('aria-expanded','true')
 }
}
function makeCollapsible(section){
 const heading=section.querySelector('h2')
 if(!heading)return // Openings and methodology already use native disclosures.
 const header=heading.closest('.line')||heading
 const details=document.createElement('details')
 details.className='metric-panel'
 details.open=true
 const summary=document.createElement('summary')
 summary.append(header)
 details.append(summary,...section.childNodes)
 section.append(details)
}
function bindMetricNavigation(){
 const stack=document.querySelector('.metrics')
 const bar=document.createElement('div')
 bar.className='quick-nav'
 bar.setAttribute('role','navigation')
 const label=t('Все показатели','All statistics')
 bar.setAttribute('aria-label',label)
 bar.innerHTML=`<button type="button" class="to-top" aria-label="${t('Наверх','Back to top')}">↑</button><div class="shortcuts"></div><select aria-label="${label}"><option value="">${label}</option></select>`
 stack.before(bar)
 const select=bar.querySelector('select')
 const shortcuts=bar.querySelector('.shortcuts')
 const entries=[]
 function jump(target){
  const details=target.closest('.record-grid')?null:target.querySelector(':scope > details')
  if(details)details.open=true
  const icon=target.querySelector('.metric-art')?.getAttribute('src')?.split('/').pop().replace('.svg','')
  const metric=target.classList.contains('finales')?'two-knights':icon
  if(metric)trackAction('metric/'+metric,metric)
  target.scrollIntoView({block:'start'})
 }
 bar.querySelector('.to-top').onclick=()=>window.scrollTo(0,0)
 function add(target,title,shortcut){
  entries.push(target)
  select.add(new Option(title,String(entries.length-1)))
  if(!shortcut)return
  const button=document.createElement('button')
  button.type='button'
  button.textContent=shortcut
  button.onclick=()=>jump(target)
  shortcuts.append(button)
 }
 for(const section of stack.querySelectorAll('section')){
  const title=section.querySelector('h2,summary').firstChild
  const name=section.classList.contains('openings')?t('Статистика дебютов','Opening statistics'):
   (section.querySelector('h2')?.textContent||title.textContent).split(' · ')[0]
  const art=section.querySelector('h2 img')?.getAttribute('src').split('/').pop()
  const short=section.classList.contains('finales')?t('Маты','Mates'):section.classList.contains('openings')?t('Дебюты','Openings'):
   {'gain.svg':t('Прирост рейтинга','Rating gain'),'fast.svg':t('Быстрая победа','Fastest win'),'standings.svg':t('Таблица','Standings'),'streak.svg':t('Серия побед','Win streak'),
    'openings.svg':t('Дерево','Explorer'),'escape.svg':name,'missed.svg':name,'prizes.svg':name,'blitz.svg':name}[art]
  if(!section.closest('.record-grid'))makeCollapsible(section)
  add(section,name,short)
 }
 select.onchange=()=>{
  if(select.value!=='')jump(entries[Number(select.value)])
  select.selectedIndex=0
 }
}
function nextRound(d){
 if(!d.nextRound?.length)return ''
 const names=new Map(d.players.map(p=>[p.id,p.name]))
 const count=d.nextRound.filter(row=>row[3]!=='*').length
 return `<section class="pad"><details><summary>${t('Тур','Round')} ${d.n+1} · ${t('завершено','completed')} ${count} / ${d.nextRound.length}</summary>
 <p>${t('Результаты Lichess на момент обновления. Тур пока не включён в таблицу и статистику.','Lichess results at the time of the update. This round is not yet included in standings or statistics.')}</p>
 ${d.nextRound.map(([num,w,b,result,url])=>`<a class="round-board" target="_blank" rel="noopener" href="${url}"><span>${num}</span><span>${names.get(w)} — ${names.get(b)}</span><b>${result==='*'?t('В игре','In play'):result.replace('1/2-1/2','½–½')} ↗</b></a>`).join('')}</details></section>`
}
function endingSection(d){
 const notes={
  G9c6aOvg:t('После последнего хода в записи Lichess, 105.Nf6, конь на f6 держит g8 и h7, а король на f7 закрывает g7. Без пешки у чёрных был бы пат. Но пешка обязана пойти на f1, и второй конь с f8 ставит мат на g6.','After 105.Nf6, the last move recorded on Lichess, the knight covers g8 and h7, while the king on f7 covers g7. Without the pawn Black would be stalemated. Instead the pawn must promote on f1, and the other knight jumps from f8 to g6 for mate.'),
 }
 const games=Object.values(d.openings).flat()
 const items=endings.map(({id,frames},i)=>{
  const game=games.find(g=>g.url.endsWith('/'+id))
  if(!game)return ''
  const moves=frames.map(([san],j)=>`<button data-ply="${j}">${san}</button>`).join('')
  return `<article data-study="${i}">
   <div class="mate-board" role="img"></div>
   <div><span class="badge">${t('Тур','Round')} ${game.round} · ${game.result}</span>
   <h3>${ratedName(d.players.find(p=>p.id===game.whiteId))} — ${ratedName(d.players.find(p=>p.id===game.blackId))}</h3><p>${notes[id]}</p>
   <div class="moves">${moves}</div>
   <a href="${game.url}" target="_blank" rel="noopener">Lichess ↗</a></div></article>`
 }).join('')
 return items?`<section class="pad finales"><h2 class="illustrated">${illustration('fast-mate')}${t('Мат двумя конями','Two-knight mate')}</h2>${items}</section>`:''
}
function bindEndings(){
 for(const article of document.querySelectorAll('[data-study]')){
  const {frames}=endings[article.dataset.study]
  const board=article.querySelector('.mate-board')
  const buttons=article.querySelectorAll('[data-ply]')
  function draw(ply){
   const [san,move,fen]=frames[ply]
   buttons.forEach((button,i)=>{
    button.classList.toggle('on',i===ply)
    button.setAttribute('aria-pressed',String(i===ply))
   })
   board.setAttribute('aria-label',t('Позиция после ','Position after ')+san+' · '+fen)
   board.innerHTML=[...fen.replaceAll('/','').replace(/\d/g,n=>'.'.repeat(+n))].map((p,i)=>{
    const file='abcdefgh'[i%8], rank=8-Math.floor(i/8)
    const glyph='♚♛♜♝♞♟'['kqrbnp'.indexOf(p.toLowerCase())]
    return `<span class="${(i%8+rank)%2?'dark':''} ${move.includes(file+rank)?'last':''} ${p===p.toUpperCase()?'ivory':''}">${glyph?glyph+'︎':''}${i%8?'':'<small>'+rank+'</small>'}${rank===1?'<small>'+file+'</small>':''}</span>`
   }).join('')
  }
  buttons.forEach((button,i)=>button.onclick=()=>draw(i))
  draw(frames.length-1)
 }
}
const portraits={
 '13300857':["ManuelPetrosyan23.jpg", "Stefan64", 2023, "3.0"],
 '13310828':["MariamMkrtchyan23a.jpg", "Stefan64", 2023, "3.0"],
 '13712802':["https://ratings.fide.com/profile/13712802", "FIDE"],
 '14187086':["https://ratings.fide.com/profile/14187086", "FIDE"],
 '14210363':["Umida_Omonova_at_the_46th_FIDE_Chess_Olympiad_%282%29.jpg", "TheBoburshokh", 2026, "4.0", "by"],
 '14210444':["https://ratings.fide.com/profile/14210444", "FIDE"],
 '2047640':["https://ratings.fide.com/profile/2047640", "FIDE"],
 '2093596':["https://ratings.fide.com/profile/2093596", "FIDE"],
 '21874697':["2021-Jakub-Seemann_%28cropped%29.JPG", "Krzysztof Szeląg", 2021, "4.0"],
 '26311259':["https://ratings.fide.com/profile/26311259", "FIDE"],
 '2924056':["https://ratings.fide.com/profile/2924056", "FIDE"],
 '34588124':["https://www.aa.com.tr/tr/yasam/milli-satrancci-elif-hamlelerini-kadin-buyukusta-hedefiyle-yapiyor/3680395", "Anadolu Ajansı"],
 '4180917':["https://ratings.fide.com/profile/4180917", "FIDE"],
 '44505175':["https://ratings.fide.com/profile/44505175", "FIDE"],
 '44507356':["https://ratings.fide.com/profile/44507356", "FIDE"],
 '45075204':["https://chessbase.in/news-bites/sarayu-velpula-shines-at-world-rapid-2026", "Michal Walusza / FIDE · ChessBase India"],
 '46626786':["Pranav_Anand_2019_Karlsruhe.jpg", "GFHund", 2019, "4.0"],
 '5018471':["https://ratings.fide.com/profile/5018471", "FIDE"],
 '623539':["https://ratings.fide.com/profile/623539", "FIDE"],
 '8618020':["https://ratings.fide.com/profile/8618020", "FIDE"],

 '3226646':['https://www.instagram.com/p/C1DdACpP2_j/?img_index=3','Instagram'],
 '14100010':['https://worldchess.com/players/vasyl-ivanchuk','World Chess'],
 '34254854':['https://worldchess.com/players/artem-uskov','World Chess'],
 '26363542':['https://ankara.tsf.org.tr/95-turnuva-haber/1751-im-baver-ylmaz','Türkiye Satranç Federasyonu'],
 '21807558':['https://www.szachypolskie.pl/liwia-jarocka/','Marek Skrzypczak / Szachy w Polsce, 2021'],
 '1199498':['https://www.szachypolskie.pl/sebastian-poltorak/','Szachy w Polsce, 2022'],
 '28550820':['https://www.ansa.it/lombardia/notizie/2023/08/29/scacchi-maestro-a-10-anni-il-prodigio-e-di-bergamo_6d9edc4e-46d5-452a-abe4-645f537e3fe7.html','ANSA, 2023'],
 '14216736':['Nilufarkhon_Imomkuzieva_2026_Olympiad_02.jpg','Yunfan Zhao / lichess.org',2026,'4.0'],
 '14204118':['Abdusattorov_Nodirbek_Uzchess_cup_3_masters_(cropped_v2).jpg','TheBoburshokh',2026,'1.0','cc0'],
 '25060783':['PranavVenkatesh_2022.jpg','Kreymer',2022,'4.0'],
 '8614300':['Song_Yuxin_at_the_46th_FIDE_Chess_Olympiad.jpg','Yunfan Zhao / lichess.org',2026,'4.0'],
 '24133795':['Alexey_Sarana_in_June_2026.jpg','Yunfan Zhao / Lichess',2026,'4.0'],
 '4128125':['Alexandra_Kosteniuk_in_June_2026.jpg','Yunfan Zhao / Lichess',2026,'4.0'],
 '8605114':['LeiTingjie17.jpg','Stefan64',2017,'4.0'],
 '25059530':['Praggnanandhaa_R,_Tata_Steel_chess_tournament_2025,_Round_1_(02)_(cropped_v2).jpg','Frans Peeters',2025,'2.0'],
 '5008123':['Koneru_Humpy_2026_Olympiad_(cropped).jpg','Yunfan Zhao / Lichess',2026,'4.0'],
 '6336760':['https://worldchess.com/players/cem-kaan-gokerkan','World Chess'],
 '13810251':['https://worldchess.com/players/aimonchok-zhunusbekova','World Chess'],
 '24174041':['Aleksandra_Maltsevskaya_2026_Olympiad.jpg','Yunfan Zhao / Lichess',2026,'4.0'],
 '13431552':["Khagan_Ahmad.jpg", "Dilaver Najafov", 2026, "4.0"],
 '35009192':["Arjun_Erigaisi_Uzchess_cup_3_masters_(cropped).jpg", "TheBoburshokh", 2026, "1.0", "cc0"],
 '1503014':["Magnus_Carlsen_Tata_2023_-_71_(cropped_v4).jpg", "Frans Peeters Photography", 2023, "2.0"],
 '14109336':["Kateryna_Lagno_in_2019_3x4_crop.jpg", 'Ministry of Sport of the Republic of Tatarstan', 2019, "4.0", "by"],
 '13601903':["Nana_Dzagnidze_2026_Olympiad_(cropped).jpg", "Yunfan Zhao / Lichess", 2026, "4.0"],
 '14114550':["2022-Mariya-Muzychuk_(cropped).JPG", "Krzysztof Szeląg / Wikimedia Commons", 2022, "4.0"],
 '36083534':["MarcandriaMaurizzi23.jpg", "Stefan64", 2023, "3.0"],
 '12940690':["Vincent_Keymer_in_2025.jpg", "Frans Peeters", 2025, "2.0"],
 '34219366':["Valeria_Kleymenova.jpg", "Andrei Krieger", 2026, "1.0", "cc0"],
 '42529271':["Melika_Mohammadi_2026_Olympiad.jpg", "Yunfan Zhao / Lichess", 2026, "4.0"],
 '932400':["TeodoraInjac23_(cropped).jpg", "Stefan64", 2023, "3.0"],
 '12528897':["Mobina_Alinasab_2026_Olympiad_(cropped).jpg", "Yunfan Zhao / Lichess", 2026, "4.0"],
 '8601283':["Xue_Zhao_(cropped).jpg", "Leigh Atkins", 2008, "", "pd"],
 '25165518':['https://www.chess.com/players/charvi-a','Chess.com'],
 '55653537':['Roman_Shogdzhiev_WTRBCC2026_R9_(cropped).jpg','Yunfan Zhao / Lichess',2026,'4.0'],
 '497592':['Bodhana_Sivanandan_2026_Olympiad_(cropped).jpg','Yunfan Zhao / Lichess',2026,'4.0'],
 '4000102':['Fred_Berend_(cropped).jpg','Stefan64',2008,'3.0'],
 '4000510':['ElviraBerend.jpg','Stefan64',2010,'3.0']
}
function playerImage(x){
 if(portraits[x.id])return `<img class="player-image" src="photos/${x.id}.${["26363542", "3226646", "13712802", "14187086", "2047640", "2093596", "44507356", "45075204", "623539", "8618020"].includes(x.id)?'png':'jpg'}" alt="${x.name}">`
 const initials=x.name.split(' ').map(part=>part[0]).slice(0,2).join('')
 return `<span class="player-image initials" aria-hidden="true">${initials}</span>`
}
function credit(id){
 const [file,author,year,license,type='by-sa']=portraits[id]
 if(file.startsWith('https://'))return `<a href="${file}" target="_blank" rel="noopener">${author}</a>`
 const source='https://commons.wikimedia.org/wiki/File:'+file
 const url=type==='cc0'?'https://creativecommons.org/publicdomain/zero/1.0/':type==='pd'?source:`https://creativecommons.org/licenses/${type}/${license}/`
 const label=type==='pd'?'Public domain':type==='cc0'?'CC0 1.0':`CC ${type.toUpperCase()} ${license}`
 return `<a href="${source}" target="_blank" rel="noopener">${id==='14109336'?t('Министерство спорта Республики Татарстан',author):author}, ${year}</a> · <a href="${url}">${label}</a>`
}
function recordPlayer(x,showPhoto){
 const info=`<h3>${profile(x)}</h3><span class="muted">${x.fed} ${t('· №','· #')} ${x.rank}</span>`
 if(!showPhoto)return `<div class="stat">${info}</div>`
 return `<div class="stat portrait"><a href="${x.card}" target="_blank" rel="noopener" title="${t('Карточка на Chess-Results','Player details on Chess-Results')}">${playerImage(x)}</a><div>${info}</div></div>`
}
function photoCredits(players){
 const list=players.filter(p=>portraits[p.id]).map(p=>`<p>${p.name} · ${credit(p.id)}</p>`).join('')
 return `<section class="pad"><details><summary>${t('Авторы и источники фотографий','Photo credits')}</summary><p>${t('Миниатюры кадрированы для отображения.','Thumbnails cropped for display.')}</p>${list}</details></section>`
}
function forecastNote(d,total){
 if(!d.simulation)return ''
 const {runs,paths,paired}=d.simulation
 const number=x=>x.toLocaleString(t('ru-RU','en-GB'))
 const pairing=paired?t('Пары и цвета ближайшего тура взяты с Chess-Results.','Next-round pairings and colours come from Chess-Results.'):''
 const sample=d.n===total
  ?t(`После швейцарского этапа мы смоделировали плей-офф ${number(runs)} раз.`,`We simulated the knockout ${number(runs)} times using the final Swiss results.`)
  :t(`Модель рассчитала ${number(runs)} исходов турнира. Для каждого из ${number(paths)} сценариев перед последним туром мы ${runs/paths} раз разыграли этот тур и плей-офф.`,`We simulated ${number(runs)} outcomes by playing the last round and knockout ${runs/paths} times for each of ${number(paths)} scenarios leading into the final round.`)
 return `<details class="forecast-note">
  <summary>${t('Как рассчитан 90%-й диапазон мест','How the 90% rank interval works')}</summary>
  <p>${t('В указанный диапазон игрок попал как минимум в 90% симуляций. Границы — 5-й и 95-й процентили итогового места. Нажмите на заголовок столбца, чтобы отсортировать игроков по медиане.','The player finished in this range in at least 90% of simulations. The bounds are the 5th and 95th percentiles of final rank. Select the column header to sort by median rank.')}</p>
  <p>${sample} ${t('Вероятности победы, ничьей и поражения зависят от блиц-рейтинга, результатов с учётом силы соперников и цвета фигур.','Win, draw and loss probabilities account for blitz ratings, performance against previous opponents and colour.')}</p>
  ${d.n===total?'':`<p>${pairing} ${t('Остальные пары определяем по голландской системе ФИДЕ. Игроков, которым за пропуск ближайшего тура начислен ноль, считаем выбывшими.','We use the FIDE Dutch system for unpublished pairings. We assume players with a zero-point bye in the next round will not return.')}</p>`}
  <p>${t('При равенстве очков учитываем дополнительные показатели. Четверо лучших выходят в плей-офф. Проигравшие в полуфиналах делят 3–4-е места. При счёте 2:2 шансы в армагеддоне оцениваем по силе игроков без учёта ставок времени.','After Swiss tiebreaks the top four play semifinals and a final. Losing semifinalists share 3rd–4th place. At 2–2, Armageddon odds depend on player strength, without time bids.')}</p>
 </details>`
}
function forecastCell(x){
 const [low,median,high]=x.forecast
 const title=t('Медиана','Median')+' · '+(median===3?'3–4':median)
 return `<td class="forecast"><span title="${title}">${low===high?low:low+'–'+high}</span></td>`
}
function show(){
 updateLanguage()
 const i=Math.max(0,keys.indexOf(location.hash.slice(1))),w=i%2,b=i>1,d=rapid[i],total=[13,11,19,15][i]
 const prizes=(w?[40,...(b?[25,15,15,12,9.5,7.5,5.5,4.25,4.25]:[27,19,14,11,8,6,5,4,4]),...[3,2,1.4,1].flatMap(v=>repeat(5,v))]:[70,50,...(b?[28,28,24,21,18,15,12]:[36,28,23,19,16,13,11]),10,...repeat(7,5),...repeat(8,3),...repeat(10,1.5)]).map(x=>x*1000)
 const fund=prizes.reduce((a,b)=>a+b)
 const url=!d?'https://chess-results.com/tnr'+(w?1562612:1562609)+'.aspx?lan=1':d.url
 document.querySelector('nav').innerHTML=names.map((n,j)=>`<a class="${j===i?'active':''}" href="#${keys[j]}">${n}</a>`).join('')
 let content=''
 if(!d){
 content=`<section><div class="pad"><h2 class="illustrated">${illustration('prizes')}${t('Призовые по местам','Prizes by place')}</h2><p>${t('Результаты и статистика игроков появятся после начала турнира и обновления данных.','Results and player statistics will appear after the first tournament update.')}</p></div><table><thead><tr><th>${t('Место','Place')}</th><th>${t('Стадия','Stage')}</th><th>${t('Приз','Prize')}</th></tr></thead><tbody>${prizes.map((v,j)=>j===3?'':`<tr><td>${j===2?'3–4':j+1}</td><td>${j<4?t('Плей-офф','Knockout'):t('Швейцарская система','Swiss')}</td><td>${j===2?t('по '+money(v),money(v)+' each'):money(v)}</td></tr>`).join('')}</tbody></table></section><aside><section class="pad"><h2 class="illustrated">${illustration('blitz')}${t('Формат блица','Blitz format')}</h2><p>${total}${t(` туров по швейцарской системе. Четыре лучших игрока выходят в полуфиналы. Проигравшие в полуфиналах делят 3–4-е места и получают бронзовые медали. Матчи состоят из четырёх партий с тай-брейком при равенстве.`,` Swiss rounds. The top four advance to the semifinals. Both losing semifinalists share third place and receive bronze medals. Each match consists of four games, followed by a tiebreak if needed.`)}</p><p>${t('Среди участников, не попавших в плей-офф, призы за места с одинаковым количеством очков делятся поровну.','Players who miss the knockout stage and finish on the same score share their prize money equally.')}</p></section></aside>`
 }else{
 const finished=d.n===total
 const p=d.players
 p.forEach((x,j)=>{
 x.rank=j+1
 if(d.simulation)x.median=x.forecast[1]
 const group=p.filter(y=>y.pts===x.pts),start=p.indexOf(group[0])
 x.cash=prizes.slice(start,start+group.length).reduce((a,b)=>a+b,0)/group.length
 })
 const record=(icon,label,value,body)=>`<section class="pad record"><div class="line"><h2 class="illustrated">${illustration(icon)}${label}</h2></div>${body}<div class="record-value">${value}</div></section>`
 const stat=(label,key,fn)=>{
  const value=fn(...p.map(x=>x[key]).filter(Number.isFinite))
  const icon=key==='delta'?'gain':fn===Math.max?'young':'veteran'
  const leaders=p.filter(x=>x[key]===value)
  const players=leaders.map(x=>recordPlayer(x,key==='year'||leaders.length===1)).join('')
  return record(icon,label,key==='delta'?eloChange(value)+t(' пунктов',' points'):age(value),players)
 }
 const byId=new Map(p.map(x=>[x.id,x]))
 const gamesByUrl=new Map(Object.values(d.openings).flat().map(g=>[g.url,g]))
 const game=(games,j)=>{
  if(!games.length)return ''
  const label=[t('Самая быстрая победа','Fastest win'),t('Самая долгая партия','Longest game'),t('Победа андердога','Underdog win'),t('Самый быстрый мат','Fastest checkmate')][j]
  const move=Math.ceil(games[0][0]/2)
  const value=j===2?ratingGap(games[0][6]):moveCount(move)
  const links=games.map(([,a,c,r,rd,u,,white,black,mate])=>{
   const players=[a,c].map((name,i)=>ratedName({name:name.split(', ').reverse().join(' '),elo:[white,black][i]}))
   const pairing=gamesByUrl.get(u)
   const [left,right]=r==='1/2-1/2'?['½','½']:r.split('-')
   const score=`<div class="pair-score">${left} <i class="versus">VS</i> ${right}</div>`
   const pair=pairing?[pairing.whiteId,pairing.blackId].map((id,index)=>{
    const player=byId.get(id)
    return `<a class="pair-player" href="${player.card}" target="_blank" rel="noopener" title="${t('Карточка на Chess-Results','Player details on Chess-Results')}">${playerImage(player)}<strong>${players[index]}</strong></a>`
   }).join(score):''
   return `<div class="game">${pair?`<div class="pair">${pair}</div>`:`<h3>${players.join(' '+left+'–'+right+' ')}</h3>`}<div class="game-footer"><a class="view-game" href="${u}">Lichess · ${t('Тур','Round')} ${rd.split('.')[0]}${mate?' · '+mate:''} ↗</a></div></div>`
  }).join('')
  return record(['fast','long','upset','fast-mate'][j],label,value,links)
 }
 content=`<div><section><div class="pad"><div class="line"><h2 class="illustrated">${illustration('standings')}${t('Турнирная таблица','Standings')}</h2><span class="muted">${p.length}${t(' игроков',' players')}</span></div>
 <p>${finished?t(`По итогам турнира призы за ${prizes.length} мест делят ${p.filter(x=>x.cash).length} игроков. При равенстве очков суммы делятся поровну.`,`Based on the final standings, ${p.filter(x=>x.cash).length} players share the prizes for ${prizes.length} places. Players with equal scores split the prize money equally.`):t(`Если бы турнир завершился сейчас, призы за ${prizes.length} мест разделили бы ${p.filter(x=>x.cash).length} игроков. При равенстве очков суммы делятся поровну.`,`If the tournament ended now, ${p.filter(x=>x.cash).length} players would share the prizes for ${prizes.length} places. Players with equal scores split the prize money equally.`)}</p>
 ${forecastNote(d,total)}
 <div class="line controls"><div><button class="on">${t('Топ-4','Top 4')}</button> <button>${t('Призовая зона','Prize places')}</button> <button>${t('Все игроки','All players')}</button></div><input type="search" placeholder="${t(`Найти игрока`,`Find a player`)}" aria-label="${t(`Поиск игрока`,`Search players`)}"></div></div>
 <div class="standings"><table><thead><tr><th>${t('№','Rank')}</th><th>${t('Игрок','Player')}</th>${d.simulation?`<th class="forecast" title="${t('Сортировать по медиане','Sort by median rank')}">${t('Прогноз места','Projected rank')}</th>`:''}<th>${t('Фед.','Fed.')}</th><th class="elo">${t('Возраст','Age')}</th><th class="elo">Elo</th><th>Δ Elo</th><th>${t('Очки','Pts')}</th><th>${t('Приз','Prize')}</th></tr></thead><tbody></tbody></table></div></section>${nextRound(d)}${d.tree?`<section class="pad explorer"><h2 class="illustrated">${illustration('openings')}${t('Дерево дебютов','Opening explorer')}</h2><div class="tree-note">${t('Первые четыре хода. Чем толще стрелка, тем чаще играли этот ход в выбранной линии. Результаты показаны по итогам партий.','First four moves. Thicker arrows indicate more frequent moves in this line. Results show final game outcomes.')}</div><div class="explorer-body" tabindex="0"></div></section>`:''}${openingStats(d)}</div>
 <aside><div class="record-grid">
 ${stat(t('Максимальный прирост рейтинга','Largest rating gain'),'delta',Math.max)}
 ${streakCard(d)}
 ${stat(w?t('Самая юная','Youngest player'):t('Самый юный','Youngest player'),'year',Math.max)}
 ${stat(w?t('Самая старшая','Oldest player'):t('Самый старший','Oldest player'),'year',Math.min)}
 ${turnaroundCard(d,false)}
 ${turnaroundCard(d,true)}
 ${[1,4,2,3].map(k=>game(d.games[k]||[],k-1)).join('')}
 </div>
 ${w||b?'':endingSection(d)}
 ${photoCredits(p)}
 <section class="pad"><details><summary>${t('Скачать партии','Download games')} (PGN) · ${d.games[0]}</summary>${(b?(w?['rsPSCskS']:['6IfWO9Z4','at3BwiaH']):w?['ZgU5O7qM']:['wUgQa6Qd','TJVFnFcL']).map((id,j)=>`<p><a href="https://lichess.org/api/broadcast/${id}.pgn">${w?names[i]:names[i]+' · '+t('Часть ','Part ')+(j+1)} ↓</a></p>`).join('')}</details></section>
 <section class="pad"><details><summary>${t('Как считаем показатели','How the statistics work')}</summary><p>${t('Длину партии считаем в полуходах. Для побед над соперниками с более высоким Elo вычитаем стартовый рейтинг победителя из рейтинга соперника и выбираем наибольшую разницу.','Game length is measured in half-moves. For wins against higher-rated opponents, we subtract the winner’s starting Elo from the opponent’s starting Elo and show the largest difference.')}</p><p>${t('Порядок мест взят из Chess-Results. При дележе первого места чемпион определяется на тай-брейке. Размер приза округлён до центов.','Rankings follow Chess-Results. A playoff decides the champion if players tie for first. Prizes are rounded to the nearest cent.')}</p><p>${t('Прирост Elo рассчитан по сыгранным партиям, стартовым рейтингам и коэффициенту K. Год рождения и K взяты из списка FIDE и карточек турнира. Возраст указан на конец 2026 года.','Elo changes use the games played, initial ratings and K-factors. Birth years and K-factors come from FIDE and tournament profiles. Ages are as of the end of 2026.')}</p></details></section></aside>`
 }
 document.querySelector('main').innerHTML=`<div class="summary"><span class="badge">${!d?t('Старт 29 декабря','Starts 29 December'):d.n===total?t('Итоги · '+total+' туров','Final · '+total+' rounds'):t('После '+d.n+' из '+total+' туров','After '+d.n+' of '+total+' rounds')}</span><strong>${b?total+t(' туров + плей-офф · 3 + 2',' Swiss rounds + knockout · 3 + 2'):'15 + 10'}</strong><strong>${t(`Призовой фонд ·`,`Prize fund ·`)} ${money(fund)}</strong><span class="muted">${!d?t('29–30 декабря 2026','29–30 December 2026'):'Chess-Results · '+d.date}</span></div><div class="metrics">${content}</div><footer>
 <p class="disclaimer">${t('Информация на сайте неофициальная. Аналитика основана на регламенте FIDE, турнирных таблицах Chess-Results и базе партий Lichess и может содержать неточности.','This site is unofficial. The analysis is based on FIDE regulations, Chess-Results standings and the Lichess game database. It may contain errors.')} <a href="https://worldrapidandblitz.fide.com/">${t('Официальный сайт чемпионата','Official championship website')} ↗</a></p>
 <a href="${url}">Chess-Results ↗</a><a href="https://handbook.fide.com/files/handbook/wrbc_regulations_2026_${w?'women':'open'}.pdf">${t(`Регламент FIDE`,`FIDE regulations`)} · § 4.4 ↗</a><a href="https://ratings.fide.com/download_lists.phtml">${t(`Рейтинги FIDE`,`FIDE ratings`)} ↗</a></footer>`
 bindMetricNavigation()
 if(!d)return
 bindEndings()
 bindOpeningSort()
 bindExplorer(d)
 bindPlayerGames(d)
 let mode=0
 const input=document.querySelector('.controls input'),buttons=document.querySelectorAll('.controls button')
 const columns=['rank','name',...(d.simulation?['median']:[]),'fed','age','elo','delta','pts','cash']
 const headers=document.querySelectorAll('.standings th')
 let field='rank',direction=1
 function compare(a,b){
  const av=field==='age'?2026-a.year:a[field]
  const bv=field==='age'?2026-b.year:b[field]
  if(av==null||bv==null)return (av==null)-(bv==null)||a.rank-b.rank
  const diff=typeof av==='string'?av.localeCompare(bv,document.documentElement.lang):av-bv
  return direction*diff||a.rank-b.rank
 }
 headers.forEach((th,i)=>{
  const button=document.createElement('button')
  button.textContent=th.textContent
  th.replaceChildren(button)
  button.onclick=()=>{
   const next=columns[i]
   direction=field===next?-direction:(['rank','name','median','fed'].includes(next)?1:-1)
   field=next
   render()
  }
 })
 function render(){
 const expanded=new Set(Array.from(document.querySelectorAll('.player-toggle[aria-expanded="true"]'),b=>b.dataset.rank))
 headers.forEach((th,i)=>th.setAttribute('aria-sort',columns[i]===field?(direction===1?'ascending':'descending'):'none'))
 buttons.forEach((el,j)=>el.classList.toggle('on',j===(input.value.trim()?2:mode)))
 const q=input.value.trim().toLowerCase()
 document.querySelector('tbody').innerHTML=d.players.filter(x=>(q||mode===2||(mode===1?x.cash:x.rank<=4))&&(x.name+' '+x.fed).toLowerCase().includes(q)).sort(compare).map(x=>`<tr><td><span class="rank" data-rank="${x.rank}">${x.rank}</span></td><td><button class="player-toggle" data-rank="${x.rank}" aria-expanded="false">${x.rank<=4?playerImage(x):''}${x.name}</button><small>${x.title}</small></td>${d.simulation?forecastCell(x):''}<td>${x.fed}</td><td class="elo" style="white-space:nowrap">${age(x.year)}</td><td class="elo">${x.elo}</td><td>${eloChange(x.delta)}</td><td><strong>${x.pts.toLocaleString(t('ru-RU','en-GB'))}</strong></td><td>${x.cash?money(x.cash):'—'}</td></tr>`).join('')||`<tr><td colspan="${columns.length}">${t('Игрок не найден','No matching player')}</td></tr>`
 if(expanded.size)document.querySelectorAll('.player-toggle').forEach(b=>{if(expanded.has(b.dataset.rank))b.click()})
 }
 buttons.forEach((el,j)=>el.onclick=()=>{mode=j;input.value="";render()})
 input.oninput=()=>{render()}
 render()
}
window.onhashchange=show
show()
// Queue interactions until the asynchronous tracker is ready.
function startAnalytics(){
 if(location.hostname!=='sergey-preobrazhensky.github.io')return
 window.goatcounter={no_onload:true}
 const script=document.createElement('script')
 script.dataset.goatcounter='https://yavi.goatcounter.com/count'
 script.src='https://gc.zgo.at/count.js'
 script.async=true
 const pending=[]
 let last=''
 function send(hit){
  if(window.goatcounter?.count)window.goatcounter.count(hit)
  else if(pending.length<100)pending.push(hit)
 }
 script.onload=()=>{
  if(window.goatcounter?.count)pending.splice(0).forEach(send)
 }
 function page(){
  const i=Math.max(0,keys.indexOf(location.hash.slice(1)))
  if(last===keys[i])return
  last=keys[i]
  send({path:location.pathname+'#'+last,title:names[i]})
 }
 trackAction=(action,title)=>send({event:true,path:last+'/'+action,title})
 window.addEventListener('hashchange',page)
 page()
 send({event:true,path:'site-visit',title:'Site visits'})
 document.head.append(script)
}
let trackAction=()=>{}
startAnalytics()
