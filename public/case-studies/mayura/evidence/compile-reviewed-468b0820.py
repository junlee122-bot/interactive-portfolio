from pathlib import Path
from importlib.machinery import SourceFileLoader
import json,re,hashlib,collections
W=Path(__file__).resolve().parent;R=W.parents[1]
encode=SourceFileLoader('prep13',str(W/'prepare-tests.py')).load_module().encode
items=json.loads((W/'approved-corrections.json').read_text(encoding='utf-8'))
changes=items['changes'];texts={f.name:f.read_text(encoding='utf-8-sig') for f in (R/'work/final-release/source').glob('*.dat')}
originals=dict(texts)
def signature(text):
 variables=re.findall(r'\$\{[^}]*\}',text)
 commands=re.findall(r'\$\(\s*([^\s()]+)',text)
 choices=re.findall(r'\\q\[[^\]]*?","([^\]]+)\]',text)
 controls=re.findall(r'\\(?:[01]|s\[-?\d+\]|w\d+|[netcxq_*!-])',re.sub(r'\\_u\[\d+\]','',text))
 return variables,commands,choices,controls,text.count(','),text.count('"')
for c in changes:
 lines=texts[c['file']].splitlines(keepends=True)
 before=c.get('rawBefore',c['before']);after=c.get('rawAfter',c['after'])
 candidates=[i for i,line in enumerate(lines) if line.startswith(c['key']+' :') and before in line]
 if c.get('line'):candidates=[i for i in candidates if i+1==c['line']]
 assert len(candidates)==1,(c['id'],candidates)
 i=candidates[0];old=lines[i];assert old.count(before)==1,(c['id'],'ambiguous token')
 new=old.replace(before,after,1)
 assert signature(old)==signature(new),(c['id'],'runtime syntax changed')
 lines[i]=new;texts[c['file']]=''.join(lines)
 c.update(appliedLine=i+1,beforeLine=old.rstrip('\r\n'),afterLine=new.rstrip('\r\n'))
report={'date':'2026-10-18','version':'1.3 Final','changeCount':len(changes),'files':{},'changes':changes,'deferred':items.get('deferred',[]),'runtimeSyntaxPreserved':True}
for name,text in texts.items():
 (W/'source'/name).write_text(text,encoding='utf-8')
 compiled=encode(text);(W/'package/ghost/master'/name).write_bytes(compiled)
 report['files'][name]={'changed':text!=originals[name],'sha256':hashlib.sha256(compiled).hexdigest(),'sourceSha256':hashlib.sha256((W/'source'/name).read_bytes()).hexdigest(),'changedLines':sum(a!=b for a,b in zip(originals[name].splitlines(),text.splitlines()))}
marker=W/'package/.mayura-korean-patch.json';m=json.loads(marker.read_text(encoding='utf-8-sig'))
m.update(patchVersion='1.3 Final',researchVersion=9,revisionDate='2026-10-18',translationReview='review-1.3.json')
marker.write_text(json.dumps(m,ensure_ascii=False,indent=2),encoding='utf-8')
(W/'corrections-applied.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'changes':len(changes),'changedLines':{n:v['changedLines'] for n,v in report['files'].items()},'runtimeSyntaxPreserved':True},ensure_ascii=False))
