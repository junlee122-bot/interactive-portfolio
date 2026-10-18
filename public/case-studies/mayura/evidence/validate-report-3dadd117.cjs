const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const dir=path.resolve(__dirname,'../../outputs/Mayura-Korean-Research9-Guide'),catalog=fs.readFileSync(path.join(dir,'games.html'),'utf8'),report=fs.readFileSync(path.join(dir,'research-v9.html'),'utf8');
const raw=JSON.parse(catalog.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
raw.records[0].researchHistoryThroughV8={validationOnly:'history-only-sentinel-9d5a7b'};
const make=(value='')=>({value,textContent:'',innerHTML:'',hidden:false,events:{},addEventListener(k,f){this.events[k]=f;}});
let el={query:make(''),cat:make(''),scope:make('focus'),count:make(),cards:make(),more:make()};el.data=make();el.data.textContent=JSON.stringify(raw);
const script=[...catalog.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(x=>!x.trim().startsWith('{')).join('\n');
vm.runInNewContext(script,{document:{getElementById:id=>{assert(el[id],id);return el[id]}}});
assert.equal(el.count.textContent,'14개 표기');
for(const [cat,n] of [['candidate',12],['unresolved',2],['documented',0]]){el.cat.value=cat;el.cat.events.change();assert.equal(el.count.textContent,n+'개 표기');}
el.cat.value='';el.scope.value='all';el.scope.events.change();assert.equal(el.count.textContent,'1,397개 표기');
el.query.value='history-only-sentinel-9d5a7b';el.query.events.input();assert.equal(el.count.textContent,'0개 표기');
el.query.value='信玄';el.query.events.input();assert(el.cards.innerHTML.includes('信玄'));assert.equal(raw.records.find(x=>x.japanese==='信玄').category,'documented');
el.query.value='스타 파이터';el.scope.value='focus';el.scope.events.change();assert.equal(el.count.textContent,'1개 표기');assert(el.cards.innerHTML.includes('9차'));
const star=raw.records.find(x=>x.japanese==='スターファイター');assert(star.researchHistoryThroughV8);assert(star.round9Research);
assert.equal(raw.records.filter(x=>x.round9Reviewed).length,14);assert.equal(raw.quotationResearch.entries.filter(x=>x.round9Research).length,5);
let cards=[...report.matchAll(/<article class="record"[^>]*>([\s\S]*?)<\/article>/g)].map(m=>({textContent:m[1].replace(/<[^>]*>/g,' '),hidden:false}));assert.equal(cards.length,19);
let filter=make(),count=make();const rs=[...report.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
vm.runInNewContext(rs,{document:{getElementById:id=>id==='filter'?filter:count,querySelectorAll:()=>cards}});
for(const [q,n]of [['ぐーるちゃん',1],['プレス・クラブ',1],['no-result-unique-xyz',0],['',19]]){filter.value=q;filter.events.input();assert.equal(count.textContent,n+'개 항목');assert.equal(cards.filter(c=>!c.hidden).length,n);}
const result={passed:true,checks:['전체목록1397','후속게임14','후보12/미확인2','기존신겐식별유지','신규자료현재검색반영','대사5개상세보존','보고서19항목','대사검색·검색결과없음·필터초기화'],guiRendered:false};
fs.writeFileSync(path.join(__dirname,'report-validation.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));

