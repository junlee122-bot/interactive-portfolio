from pathlib import Path
import json,html,re,shutil,collections,hashlib,zipfile
p=Path(__file__).parent.resolve();ws=p.parents[1]
out=ws/'outputs/Mayura-Korean-Research9-Guide';base=ws/'outputs/Mayura-Korean-Research8-Guide'
rd=lambda f:json.loads(Path(f).read_text(encoding='utf-8-sig'))
entries=lambda x:x if isinstance(x,list) else x.get('entries',x.get('records',[]))
games=entries(rd(p/'candidates-a.json'))+entries(rd(p/'candidates-b.json'))+rd(p/'unresolved.json')
quotes_raw=rd(p/'quotes.json');quotes=entries(quotes_raw)
assert len(games)==14 and len({x['japanese'] for x in games})==14
assert {x['branch'] for x in quotes}=={6,12,16,18,22}
summary=rd(p/'summary.json')
coverage={f.stem:rd(f) for f in sorted(p.glob('source-coverage-*.json'))}
coverage['DQII 전사 범위 별도검토']=rd(p/'root-script-review.json')
shutil.copytree(base,out,dirs_exist_ok=True)
data=rd(base/'game-research.json')
for r in data['records']:
 n=next((x for x in games if x['japanese']==r['japanese']),None)
 if not n:continue
 if n.get('recommendedKorean'):assert n['recommendedKorean']==r['patchKorean'],n['japanese']
 history=dict(r);current={k:r[k] for k in ['japanese','patchKorean','originalLocations','patchRecommendation'] if k in r}
 current.update(n)
 current.update(round9Research=n,round9Reviewed=True,researchHistoryThroughV8=history,
  status=n.get('status',n.get('verdict','')),reason=n.get('reason',n.get('verdict','')),
  identity=n.get('finalIdentity',n.get('identity',n.get('preferredIdentity',n['japanese']+' — 작품·판본 후보 유지'))),
  contextualEvidence=n.get('contextualEvidence',n.get('originalContext',history.get('contextualEvidence'))),
  candidateComparison=n.get('candidateComparison',n.get('alternatives',[])),notes=n.get('newFindings',n.get('changes',[])),
  references=n.get('newEvidence',n.get('sources',n.get('evidence',[]))))
 current['categoryLabel']=history['categoryLabel'];r.clear();r.update(current)
counts=dict(collections.Counter(r['category'] for r in data['records']))
assert counts=={'official':557,'documented':806,'series':20,'candidate':12,'unresolved':2},counts
assert len(data['records'])==1397 and next(x for x in data['records'] if x['japanese']=='信玄')['category']=='documented'
data.update(version=9,date='2026-10-17',patchVersion='1.2 Final / 조사자료 9차',runtimeModifiedThisRound=False,
 counts=counts,currentReview={'reviewedGames':14,'reviewedQuotes':5,'newConfirmed':0,'after':{'candidate':12,'unresolved':2}},
 scope='고유 원문 표기 1,397개·슬롯 1,562개. 후보12개·미확인 게임2개·대사5개의 미열람 본문과 대본 확보 범위를 추가 점검했다.')
data['methodology']=[
 '현재 판정과 이번 읽은 자료는 round9Research를 따른다. 이전 연구는 각 역사 기록과 8차 보고서에 보존했다.',
 '새 지면 직접 판독, 기존 자료 재열람, 검색엔진 공개 발췌, 서지·목차만 확인한 자료, 접근 실패를 구별했다.',
 '프로그램 덤프 속 문자, 제작자 메모, 게임에서 실제 표시되는 대사를 구분했다. 일부 코드·본문을 읽은 것을 전체 게임 대본 확보로 세지 않았다.',
 '공략 지면 전체와 게임 대본 전체는 다르다. 제목만 제시된 마유라 원문에 동명작의 인물·기종 단서가 없으면 공략집을 더 읽어도 판본은 확정되지 않을 수 있다.',
 '전사본 작성자의 누락 고지와 판본을 확인했다. OCR·색인·일부 전사에서 검색되지 않았다는 이유로 게임 안에 문장이 없다고 단정하지 않았다.',
 '실행 사전·미궁·DLL은 이번에 변경하지 않았고 새 SSP 실행 검수를 수행했다고 주장하지 않는다.']
for q in data['quotationResearch']['entries']:
 n=next((x for x in quotes if x['branch']==q['branch']),None)
 if n:q['round9Research']=n
data['quotationResearch']['round9Review']=quotes_raw
(out/'game-research.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
report={'version':9,'date':'2026-10-17','summary':summary,'games':games,'quotations':quotes_raw,'coverage':coverage,'runtimeChanged':False}
(out/'research-v9.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
for f in ['candidates-a.json','candidates-b.json','quotes.json','unresolved.json','root-script-review.json','summary.json']+[x.name for x in p.glob('source-coverage-*.json')]:
 shutil.copyfile(p/f,out/('v9-'+f))
E=lambda s:html.escape(str(s))
labels={'japanese':'원문 표기','patchKorean':'패치 표기','category':'판정','status':'판정','reason':'판단 근거','verdict':'판단','identity':'작품 식별','preferredIdentity':'우선 해석','newEvidence':'이번 근거','newFindings':'새 확인 내용','sources':'자료별 확인 범위','title':'자료 이름','url':'출처 링크','urls':'출처 링크','sourceType':'자료 종류','accessScope':'실제 열람 범위','supports':'확인 내용','remainingLimits':'남은 한계','limitations':'한계','fullScriptStatus':'전체 대본 확보 여부','isFullGameScript':'게임 전체 대본 여부','gameplayEvidence':'실제 게임 내용','locator':'자료 위치','originalContext':'원문 맥락','contextualEvidence':'원문 맥락','changes':'이번에 달라진 점','findings':'판독 결과','conclusion':'결론','searchQueries':'검색식','entries':'항목별 기록','method':'검토 방법','scope':'범위','notes':'해설','newThisRound':'이번 신규 확인','coverage':'확인 범위','pagesActuallyRead':'실제로 읽은 쪽','fullScriptCoverage':'대본 확인 범위','newFullGameScripts':'전체 게임 대본 신규 확보 수','newGuidebookBodies':'공략집 본문 신규 확보 수','newPrimaryScope':'이번 1차 자료 범위','limits':'한계','decisiveEvidenceNeeded':'확정에 필요한 근거','neededEvidence':'추가로 필요한 근거'}
def show(x):
 if isinstance(x,dict):return '<dl>'+''.join('<dt>'+E(labels.get(k,k))+'</dt><dd>'+show(v)+'</dd>' for k,v in x.items() if v not in [None,[],{}])+'</dl>'
 if isinstance(x,list):return '<ul>'+''.join('<li>'+show(v)+'</li>' for v in x)+'</ul>'
 if isinstance(x,bool):return '예' if x else '아니요'
 if str(x).startswith(('https://','http://')):return '<a href="'+E(x)+'" target="_blank" rel="noopener noreferrer">'+E(x)+'</a>'
 return E(x)
labels.update({'originalLocation':'원문 위치','originalLocations':'원문 위치','originalCrosscheck':'원문 고유 단서 재검색','priorEvidence':'이전 근거','authorContext':'원본 배포 맥락','verificationScope':'검증 범위','wouldChangeVerdict':'판정을 바꿀 수 있는 근거','directlyInspected':'직접 열람 범위','directVerificationScope':'직접 검증 범위','directViewingScope':'직접 판독 범위','previousEvidenceNotRecounted':'신규로 집계하지 않은 이전 근거','originalPublicationDate':'원자료 발행 시기','scanOrWebPublicationDate':'스캔·웹 공개 시기','publicationDate':'발행일','novelty':'이번 추가분','imageURLs':'원이미지 출처','imageUrl':'원이미지 출처','pageUrls':'쪽별 출처','printedPages':'인쇄 쪽','scanLeaves':'스캔 면 번호(0부터)','completeScript':'전체 대본 여부','confirmed':'자료에서 확인한 내용','notPerformed':'이번에 수행하지 않은 검증','disposition':'대조 결과','work':'대조 작품','date':'날짜','checkedDate':'확인일','reviewDate':'검토일','reviewVersion':'조사판','researchRound':'조사 차수','previousCategory':'이전 판정','previousStatus':'이전 상태','recommendedKorean':'유지한 한국어 표기','originalContext':'원문 맥락','alternatives':'대조한 후보','candidateComparison':'후보별 대조','localEvidence':'로컬 검토 자료','language':'언어','type':'자료 종류','id':'자료 식별자','entryComplete':'해당 항목 전체 열람 여부','page':'확인 위치','targetCount':'검색 대상 수','hits':'검색 결과'})
oldscript=(p.parent/'research-v8/build-release.py').read_text(encoding='utf-8')
css=re.search(r"css='''(.*?)'''",oldscript,re.S)[1]
body='<nav><a href="index.html">설치 안내</a><a href="games.html">전체 게임명 검색</a><a href="research-v8.html">이전 8차 조사</a></nav><p class="muted">마유라 한국어판 · 조사 9차 · 2026-10-17</p><h1>미열람 본문과 게임 대본 추가 조사</h1><p class="lead">'+E(summary['lead'])+'</p>'
body+='<div class="box"><h2>이번에 달라진 점</h2>'+show(summary['findings'])+'</div><div class="box"><h2>전체 대본을 읽었다고 할 수 있는가</h2>'+show(summary['coverageConclusion'])+'</div>'
body+='<p><a href="research-v9.json">전체 조사 데이터</a> · <a href="v9-root-script-review.json">DQII 전사본 누락 범위</a></p><details><summary>자료별 열람·미열람 기록</summary>'+show(coverage)+'</details><label for="filter">19개 항목 검색</label><input id="filter" placeholder="게임명·대사·기종·공략집"><p id="visible-count" aria-live="polite">19개 항목</p>'
for i,n in enumerate(games):
 r=next(x for x in data['records'] if x['japanese']==n['japanese'])
 body+='<article class="record" id="game-'+str(i)+'"><span class="tag">'+('미확인' if n['category']=='unresolved' else '후보 유지')+'</span><h2>'+E(r['patchKorean'])+' <small lang="ja">'+E(n['japanese'])+'</small></h2><p>'+E(n.get('reason',n.get('verdict',n.get('status',''))))+'</p>'
 for key in ['newFindings','changes','fullScriptStatus','remainingLimits']:
  if n.get(key):body+='<h3>'+E(labels[key])+'</h3>'+show(n[key])
 body+='<details><summary>근거·맥락·열람 범위 상세</summary>'+show({k:v for k,v in n.items() if k not in ['newFindings','changes','fullScriptStatus','remainingLimits']})+'</details></article>'
for q in quotes:
 prev=next(x for x in data['quotationResearch']['entries'] if x['branch']==q['branch'])
 title=q.get('japanese',q.get('quote',q.get('japaneseQuote','분기 '+str(q['branch']))))
 body+='<article class="record" id="quote-'+str(q['branch'])+'"><span class="tag">출전 미확인</span><h2>'+E(title)+'</h2><details><summary>원문과 현재 패치</summary><pre>'+E(prev['japanese_script'])+'</pre><pre>'+E(prev['current_korean_script'])+'</pre></details>'+show(q)+'</article>'
body+='<footer>공개 자료를 읽고 확인한 범위만 기록했습니다. 자료의 누락과 작품의 부존재를 혼동하지 않습니다. 이 패키지는 조사 문서 갱신판입니다.</footer>'
js=r'''<script>const input=document.getElementById('filter');input.addEventListener('input',()=>{const q=input.value.normalize('NFKC').toLowerCase().replace(/\s/g,'');let n=0;for(const a of document.querySelectorAll('.record')){const hit=a.textContent.normalize('NFKC').toLowerCase().replace(/\s/g,'').includes(q);a.hidden=!hit;if(hit)n++;}document.getElementById('visible-count').textContent=n+'개 항목';});</script>'''
(out/'research-v9.html').write_text('<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>마유라 조사 9차 — 본문과 대본 확인 범위</title><style>'+css+'</style></head><body><main>'+body+'</main>'+js+'</body></html>',encoding='utf-8')
# Update the current catalogue only. Dated earlier research pages stay intact.
s=(base/'games.html').read_text(encoding='utf-8');payload=json.dumps(data,ensure_ascii=False).replace('<','\\u003c')
s=re.sub(r'(<script id="data" type="application/json">)[\s\S]*?(</script>)',lambda m:m[1]+payload+m[2],s,count=1)
s=s.replace('r.round8Reviewed','r.round9Reviewed').replace('r.round8Research','r.round9Research').replace("'8차 추가 조사'","'9차 추가 조사'").replace('GAME TITLE RESEARCH · V8','GAME TITLE RESEARCH · V9')
s=s.replace('norm(JSON.stringify(r))','norm(JSON.stringify(currentSearchFields(r)))')
s=s.replace('function render(){','function currentSearchFields(r){return Object.fromEntries(Object.entries(r).filter(([k])=>!k.startsWith("researchHistory")&&!/^round[1-8]/.test(k)));}\nfunction render(){',1)
s=s.replace('최신: 19개 항목의 공략집·매뉴얼·실제 문구 대조','이전 8차: 공략집·매뉴얼·실제 문구 대조')
s=s.replace('<h1>게임명과 그 근거</h1>','<h1>게임명과 그 근거</h1><p><a href="research-v9.html">최신 9차: 미열람 본문·대본 확보 범위와 남은 근거</a></p>')
s=re.sub(r'<details><summary>조사 방법과 확인 범위[^<]*</summary>[\s\S]*?</details>',lambda m:'<details><summary>조사 방법과 확인 범위 · 9차</summary>'+show(data['methodology'])+'</details>',s,count=1)
s=s.replace('최신 8차','최신 9차').replace('최신 8차 조사','최신 9차 조사')
s=s.replace('href="research-v8.html#quote-','href="research-v9.html#quote-')
(out/'games.html').write_text(s,encoding='utf-8')
for name in ['index.html','games.html','quality.html','walkthrough.html']:
 f=out/name;s=f.read_text(encoding='utf-8');s=s.replace('</nav>','<a href="research-v9.html">최신 조사 9차</a></nav>',1)
 if name=='index.html':
  s=s.replace('Mayura-Korean-1.2-Final-Research8.nar','Mayura-Korean-1.2-Final-Research9.nar')
  s=s.replace('<h2>게임명과 패러디를 찾는 방법</h2>','<h2>게임명과 패러디를 찾는 방법</h2><p><strong>최신 9차:</strong> <a href="research-v9.html">새로 읽은 공략 본문과 전체 대본 미확보 범위</a>. 후보12개·미확인 게임2개·대사5개는 유지됩니다.</p>')
 f.write_text(s,encoding='utf-8')
src=ws/'outputs/Mayura-Korean-1.2-Final.nar';dst=ws/'outputs/Mayura-Korean-1.2-Final-Research9.nar'
with zipfile.ZipFile(src) as z:archive={n:z.read(n) for n in z.namelist()}
runtime={n:hashlib.sha256(b).hexdigest() for n,b in archive.items() if not n.startswith('docs/') and n not in ['updates2.dau','readme-ko.txt']}
assert len(runtime)==71
for f in out.rglob('*'):
 if f.is_file():archive['docs/'+f.relative_to(out).as_posix()]=f.read_bytes()
note='마유라 한국어판 1.2 Final — 조사자료 9차\n설치: '+dst.name+'을 SSP에 끌어 놓으세요.\n\n실행 사전·DLL·미궁은 1.2 Final과 같습니다. 새로 읽은 공략집 본문과 대본의 확인 범위를 문서에 반영했습니다.\n새 확정 0개; 후보12개·미확인 게임2개·대사5개 유지.\n전체 게임 대본을 모두 확보하거나 읽은 판이 아닙니다.\n보고서: docs/research-v9.html\n새 SSP 실행 검수는 수행하지 않았습니다. 저장 파일은 포함하지 않았습니다.\n\n기존 설치 안내:\n'+archive['readme-ko.txt'].decode('utf-8-sig')
archive['readme-ko.txt']=note.encode('utf-8')
archive['updates2.dau']=''.join(n+'\x01'+hashlib.md5(b).hexdigest()+'\x01\r\n' for n,b in sorted(archive.items()) if n!='updates2.dau').encode('utf-8')
assert not any(n in archive for n in ['ghost/master/mayura.ini','ghost/master/mayura.bak'])
assert runtime=={n:hashlib.sha256(archive[n]).hexdigest() for n in runtime}
for f in out.rglob('*.html'):
 s=f.read_text(encoding='utf-8');assert '\ufffd' not in s
 visible=re.sub(r'<script\b[^>]*>[\s\S]*?</script>','',s)
 for ref in re.findall(r'href="([^"#]+)(?:#[^"]*)?"',visible):
  if not ref.startswith(('http:','https:','mailto:')):assert (f.parent/ref).exists(),(f,ref)
with zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for n,b in sorted(archive.items()):z.writestr(n,b)
with zipfile.ZipFile(dst) as z:
 assert z.testzip() is None
 assert all(z.read(n)==b for n,b in archive.items())
result={'file':dst.name,'sha256':hashlib.sha256(dst.read_bytes()).hexdigest(),'bytes':dst.stat().st_size,'zipCRC':'pass','runtimeFilesUnchanged':71,'noUserSaveInArchive':True,'gameRecords':1397,'focusedGames':14,'focusedQuotes':5,'newConfirmedGames':0,'allCounts':counts,'htmlLocalLinks':'pass','newSSPGuiTest':False}
(p/'release-validation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
(ws/'outputs/Mayura-Korean-1.2-Final-Research9-README.txt').write_text(note,encoding='utf-8')
(ws/'outputs/Mayura-Korean-1.2-Final-Research9-SHA256.txt').write_text(result['sha256']+'  '+dst.name+'\n',encoding='utf-8')
print(json.dumps(result,ensure_ascii=False,indent=2))
