from opening_tree import opening_tree
import bisect,html,json,re,subprocess,zipfile,sys
from pathlib import Path
cache=Path('/tmp/wrbc26')
cache.mkdir(exist_ok=True)
def fetch(name,url):
 p=cache/name
 if not ('--cached' in sys.argv and p.exists()):
  tmp=p.with_suffix('.part')
  subprocess.run(['curl','-fsSL','--retry','3',url,'-o',tmp],check=True)
  tmp.replace(p)
 return p
def rows(s):
 for row in re.findall(r'<tr class="CRng[12] [^"]*">(.*?)</tr>',s,re.S):
  yield [html.unescape(re.sub('<[^>]+>','',v)).strip() for v in re.findall('<td[^>]*>(.*?)</td>',row,re.S)]
def record_turnarounds(body,d,byid):
 # PGN evaluations are always relative to White.
 scores=[]
 for move,raw in re.findall(r'(\d+\.+\s*[^\s{]+)\s*\{[^}]*?\[%eval ([^\], ]+)',body):
  if raw.startswith('#'):
   mate=int(raw[1:])
   if not mate:continue
   value=(1 if mate>0 else -1)*(100000-abs(mate))
  else:
   value=float(raw)
  scores.append((value,move,raw))
 assert len(scores)==body.count('[%eval ') or '#0]' in body
 if not scores:return False
 for color,other,loss,sign in [('White','Black','0-1',-1),('Black','White','1-0',1)]:
  if d['Result']==loss:continue
  value,move,raw=max(scores,key=lambda s:sign*s[0])
  if sign*value<5:continue
  player=byid[d[color+'FideId']]
  opponent=byid[d[other+'FideId']]
  event=dict(round=int(d['Round'].split('.')[0]),move=move,score=raw,url=d['GameURL'])
  decisive=d['Result']!='1/2-1/2'
  player.setdefault('escapes',[]).append(dict(
   event,white=color=='White',opponent=opponent['name'],win=decisive))
  opponent.setdefault('misses',[]).append(dict(
   event,white=other=='White',opponent=player['name'],loss=decisive))
 return True

def winning_streaks(players,cross,offset,n,links):
 best=0
 leaders=[]
 for player,row in zip(players,cross):
  run=[]
  for rd,result in enumerate(row[offset:offset+n],1):
   win=re.fullmatch(r'(\d+)([wb])1',result)
   if not win:
    run=[]
    continue
   opponent=players[int(win[1])-1]
   key=(rd,player['id'],opponent['id'])
   run.append(dict(round=rd,opponent=opponent['name'],white=win[2]=='w',url=links.get(key)))
   if len(run)>best:
    best=len(run)
    leaders=[]
   if len(run)==best:
    leaders.append(dict(id=player['id'],games=run.copy()))
 return leaders

families={}
for line in Path(__file__).with_name('openings.txt').read_text().splitlines():
 name,*aliases=line.split('|')
 families.update(dict.fromkeys(aliases,name))

def opening_family(tag):
 root=tag.split(':')[0].split(',')[0].strip()
 if root in ("Queen's Pawn Game","Indian Defense"):
  for system in ('London System','Torre Attack'):
   if system in tag:return families[system]
 return families.get(root,root)

def games(ids,n,byid,confirmed=None):
 openings={}
 lines={}
 links={}
 evaluated=0
 out=[]
 mates={}
 counts=[]
 for id in ids:
  s=fetch(id,'https://lichess.org/api/broadcast/'+id+'.pgn').read_text()
  assert '[Event ' in s
  totals=[0]*n
  seen=set()
  for g in s.split('[Event ')[1:]:
   d=dict(re.findall(r'\[(\w+) "([^"]*)"\]',g))
   incomplete=d['Result']=='*'
   if incomplete and (not confirmed or not all(k in d for k in ('Round','WhiteFideId','BlackFideId'))):continue
   if d.get('Termination')=='Unplayed':continue
   rd=int(d['Round'].split('.')[0])
   if rd>n:continue
   # Lichess can publish the same pairing under two different game URLs.
   key=(rd,d['WhiteFideId'],d['BlackFideId'])
   if incomplete and key not in confirmed:continue
   # The official score can differ from the broadcast even after play ends.
   if confirmed and key in confirmed and confirmed[key]!=d['Result']:
    print('Score correction',key,d['Result'],confirmed[key])
    d['Result']=confirmed[key]
    g=re.sub(r'(?:1-0|0-1|1/2-1/2|\*)\s*$',d['Result'],g)
   if key in seen:continue
   seen.add(key)
   totals[rd-1]+=1
   if d['Result'] in ('1-0','0-1'):
    winner,loser=('White','Black') if d['Result']=='1-0' else ('Black','White')
    links[int(d['Round'].split('.')[0]),d[winner+'FideId'],d[loser+'FideId']]=d['GameURL']
   body=g.strip().split('\n\n')[-1]
   moves=re.sub(r'{[^}]*}|\d+\.+|\$\d+',' ',body).split()
   if not moves or moves[-1]!=d['Result'] or len(moves)<2:continue
   last=moves[-2].rstrip('!?')
   if last.endswith('#') and d['Result']==('1-0' if (len(moves)-1)%2 else '0-1'):
    if d['GameURL'] in mates:continue
    mates[d['GameURL']]=last
    winner,loser=('White','Black') if d['Result']=='1-0' else ('Black','White')
    victor=byid[d[winner+'FideId']]
    defeated=byid[d[loser+'FideId']]
    mate=dict(round=int(d['Round'].split('.')[0]),url=d['GameURL'],
              move=str(len(moves)//2)+('. ' if winner=='White' else '... ')+last)
    victor.setdefault('mates',[]).append(dict(mate,opponent=defeated['name']))
    defeated.setdefault('matesReceived',[]).append(dict(mate,opponent=victor['name']))
   lines[d['GameURL']]=moves[:-1][:8]
   family=opening_family(d.get('Opening','?'))
   openings.setdefault(family,[]).append(dict(
    round=int(d['Round'].split('.')[0]),result=d['Result'],url=d['GameURL'],
    whiteId=d['WhiteFideId'],blackId=d['BlackFideId'],white=byid[d['WhiteFideId']]['name'],black=byid[d['BlackFideId']]['name']))
   # A confirmed result can be used for openings, but a truncated PGN
   # cannot establish the length of the game or a turnaround.
   if incomplete:continue
   evaluated+=record_turnarounds(body,d,byid)
   white,black=[byid.get(d.get(color+'FideId'),{}).get('elo') for color in ('White','Black')]
   gap=0
   if white and black:
    gap={'1-0':black-white,'0-1':white-black}.get(d['Result'],0)
   out.append([len(moves)-1,d['White'],d['Black'],d['Result'],d['Round'],d['GameURL'],gap,white,black])
  assert all(totals)
  counts.append(totals)
 out.sort()
 assert out
 wins=[g for g in out if g[3] in ('1-0','0-1')]
 fastest=[g for g in wins if g[0]==wins[0][0]]
 mating_games=[g for g in wins if g[5] in mates]
 fastest_mates=[g+[mates[g[5]]] for g in mating_games
                if g[0]==mating_games[0][0] and g not in fastest]
 longest=[g for g in out if g[0]==out[-1][0]]
 gap=max(g[6] for g in out)
 upsets=[g for g in wins if g[6]==gap and gap>0]
 print('Missing ratings',sum(not g[7] or not g[8] for g in wins), fastest,upsets)
 return [opening_tree(openings,lines),openings,links,counts,evaluated,sum(map(len,openings.values())),fastest,longest,upsets,fastest_mates]
def knockout(stream,players):
 # Keep Swiss player indices intact: the cross table references them by number.
 source=fetch(stream,'https://lichess.org/api/broadcast/'+stream+'.pgn')
 matches={}
 top={p['id'] for p in players[:4]}
 for block in source.read_text().split('[Event ')[1:]:
  tags=dict(re.findall(r'\[(\w+) "([^"]*)"\]',block))
  if tags['Result']=='*':continue  # unused board after a clinched match
  white,black=tags['WhiteFideId'],tags['BlackFideId']
  pair=frozenset([white,black])
  assert pair<=top
  score={'1-0':1,'0-1':0,'1/2-1/2':0.5}[tags['Result']]
  matches.setdefault(pair,[]).append(dict(white=white,black=black,score=score,
    url=tags['GameURL'],opening=tags.get('Opening','—').split(':')[0]))
 results=[]
 for pair,games in matches.items():
  totals={pid:sum(g['score'] if g['white']==pid else 1-g['score'] for g in games) for pid in pair}
  winner,loser=sorted(pair,key=totals.get,reverse=True)
  assert totals[winner]>=2.5 and totals[winner]>totals[loser]
  results.append(dict(winner=winner,loser=loser,score=[totals[winner],totals[loser]],games=games))
 assert len(results)==3 and {m['winner'] for m in results[:2]}==set(list(matches)[-1])
 assert {m['loser'] for m in results}==top-{results[-1]['winner']}
 return results

def tournament(i,blitz=False):
 url=['https://s3.chess-results.com/tnr1562611.aspx','https://s2.chess-results.com/tnr1562607.aspx'][i]
 if blitz:url='https://chess-results.com/tnr'+('1562609' if i else '1562612')+'.aspx'
 def page(a):return fetch(('b' if blitz else '')+f't{i}{a}',url+f'?lan=1&art={a}&turdet=YES&flag=30&SNode=S0&zeilen=99999').read_text()
 s=page(1)
 n=int(re.search('(?:Rank after Round |Final Ranking after )(\\d+)',s)[1])
 if not n:raise ValueError('No completed round')
 ids={r[0]:r[4] for r in rows(page(0))}
 ps=[]
 for r in rows(s):
  rank,num,_,title,name,fed,elo,pts=r[:8]
  ps.append(dict(name=' '.join(name.split(', ')[::-1]),fed=fed,title=title,id=ids[num],card=f"{url}?lan=1&art=9&snr={num}",elo=int(elo),pts=float(pts.replace(',','.'))))
 print(n,len(ps),ps[0])
 byid={p['id']:p for p in ps}
 rating=cache/'b.zip'
 if blitz and not rating.exists():fetch('b.zip','https://ratings.fide.com/download/blitz_rating_list.zip')
 with zipfile.ZipFile(rating if blitz else fetch('r.zip','https://ratings.fide.com/download/rapid_rating_list.zip')) as z:
  for line in z.open(z.namelist()[0]):
   p=byid.get(line[:15].strip().decode())
   if p is not None:p.update(year=int(line[126:130]),k=int(line[123:125]))
 # Chess-Results player card, missing from December rapid register
 if not blitz and '3226646' in byid:byid['3226646'].update(year=2002,k=40)
 cross=list(rows(page(4)))
 assert len(cross)==len(ps)
 for r,p in zip(cross,ps):
  p["rounds"]=r[5+i:5+i+n]
  p['changes']=[None]*n
  for j,v in enumerate(p['rounds']):
   m=re.fullmatch(r'(\d+)[wb]([10½])',v)
   if not m or not p.get('k'):continue
   diff=p['elo']-ps[int(m[1])-1]['elo']
   idx=bisect.bisect_left([3,10,17,25,32,39,46,53,61,68,76,83,91,98,106,113,121,129,137,145,153,162,170,179,188,197,206,215,225,235,245,256,267,278,290,302,315,328,344,357,374,391,411],min(abs(diff),400))
   # Compute in hundredths of a point to avoid intermediate rounding.
   margin={'1':50,'0':-50,'½':0}[m[2]]-idx*(1 if diff>0 else -1)
   p['changes'][j]=margin*p['k']/100
  if p.get('k'):p['delta']=round(sum(x for x in p['changes'] if x is not None),1)
 print([p for p in ps if not p.get('year')],max(ps,key=lambda p:p.get('delta',0)),ps[:3])
 streams=['wUgQa6Qd','TJVFnFcL'] if i else ['ZgU5O7qM']
 if blitz:streams=['6IfWO9Z4','at3BwiaH'] if i else ['rsPSCskS']
 confirmed={(j,p['id'],ps[int(m[1])-1]['id']):{'0':'0-1','1':'1-0','½':'1/2-1/2'}[m[2]]
            for p in ps for j,v in enumerate(p['rounds'],1) if (m:=re.fullmatch(r'(\d+)w([10½])',v))}
 tree,openings,links,counts,evaluated,*records=games(streams,n,byid,confirmed if blitz else None)
 if blitz:
  assert len(ps)==len(ids)==len(byid) and all(p.get('year') for p in ps)
  expected=set(confirmed)
  actual={(g['round'],g['whiteId'],g['blackId']) for family in openings.values() for g in family}
  print("diff",list(expected-actual)[:5],list(actual-expected)[:5])
  print('Boards',counts,'missing',len(expected-actual),'extra',len(actual-expected))
  assert len(actual)==records[0] and all(sum(c[j] for c in counts)>=len(ps)*.4 for j in range(n))
  assert len(expected-actual)<=max(2,len(expected)*.01) and not actual-expected
 streaks=winning_streaks(ps,cross,5+i,n,links)
 result=dict(tree=tree,openings=openings,streaks=streaks,counts=counts,evaluated=evaluated,players=ps,n=n,url=url+'?lan=1&art=1',date=re.search('Last update ([^,]+)',s)[1],games=records)
 if blitz:
  result['knockout']=knockout('PVuyLaQd' if i else 'ohoeQnUv',ps)
 return result
path=Path('data.js')
if '--blitz' in sys.argv:
 data=json.loads(path.read_text().removeprefix('const rapid='))
 while len(data)<4:data.append(None)
 for i in [1,0]:
  try:
   new=tournament(i,True)
   old=data[3-i]
   if old:
    assert new['n']>=old['n']
    assert all(sum(a)>=sum(b) for a,b in zip(zip(*new['counts']),zip(*old['counts'])))
   data[3-i]=new
  except Exception:
   import traceback
   traceback.print_exc()
   continue
  path.write_text('const rapid='+json.dumps(data,ensure_ascii=False))
 print('Blitz rounds', [x and x['n'] for x in data[2:]])
 sys.exit()
data=[tournament(1),tournament(0)]+json.loads(path.read_text().removeprefix('const rapid='))[2:]
if data[0]['n']==12:
 boards={}
 for rid in ['QPqdheug','1ZIhM5nO']:
  source=fetch(rid+'.new','https://lichess.org/api/broadcast/round/'+rid+'.pgn')
  for block in source.read_text().split('[Event ')[1:]:
   tags=dict(re.findall(r'\[(\w+) "([^"]*)"\]',block))
   rd,num=map(int,tags['Round'].split('.'))
   assert rd==13
   row=[num,tags['WhiteFideId'],tags['BlackFideId'],tags['Result'],tags['GameURL']]
   assert num not in boards or boards[num][1:4]==row[1:4]
   boards[num]=row
 data[0]['nextRound']=sorted(boards.values())
Path('data.js').write_text('const rapid='+json.dumps(data,ensure_ascii=False))
