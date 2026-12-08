#!/usr/bin/env python3
"""Read-only SovStaff: distinguish measured findings, candidates and manual reviews."""
import collections, hashlib, json, os, re, subprocess, urllib.request, urllib.parse
from pathlib import Path
from html.parser import HTMLParser
import xml.etree.ElementTree as ET
out=Path('sovstaff-report');out.mkdir(exist_ok=True)
def git(*a):return subprocess.check_output(['git',*a]).decode().strip()
head=git('rev-parse','HEAD')
paths=[Path(p) for p in subprocess.check_output(['git','ls-files','-z']).decode().split('\0') if p]
registry=json.loads(Path('tools/sovstaff-modules.json').read_text())
reports={}
def report(key,status,**data):reports[key]={'status':status,**data}
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
public=sorted({urllib.parse.unquote(u.path).lstrip('/') or 'index.html' for e in ET.parse('sitemap.xml').iter() if e.tag.rsplit('}',1)[-1]=='loc' for u in [urllib.parse.urlsplit(e.text or '')] if u.hostname=='belaya-mgla-sova58.github.io'})
pages=[p for p in paths if p.suffix=='.html' and p.is_file()]
texts={}
for p in paths:
    if p.suffix in ('.html','.css','.js','.json','.mjs','.webmanifest','.xml') and p.is_file() and p.stat().st_size<20_000_000 and p.parts[0] not in ('tools','scripts','.github','security'):
        try:texts[str(p)]=p.read_text(encoding='utf-8')
        except UnicodeError:pass
assets=[p for p in paths if p.parts[0]=='assets' and p.is_file()]
hashes=collections.defaultdict(list)
for p in assets:hashes[sha(p)].append(str(p))
duplicates=[v for v in hashes.values() if len(v)>1]
report('architecture','review' if duplicates else 'pass',pages=len(pages),public_pages=len(public),duplicate_asset_groups=duplicates)
joined='\n'.join(texts.values())
unused=[str(p) for p in assets if p.name not in joined and p.suffix.lower() in ('.png','.jpg','.jpeg','.webp','.svg','.mp3')]
report('unused','review' if unused else 'pass',candidates=unused,candidate_bytes=sum(Path(p).stat().st_size for p in unused),automatic_deletion=False,warning='Dynamic references and archives require manual review')
manifest={str(p):sha(p) for p in paths if p.is_file() and p.parts[0]!='.github' and p.suffix in ('.html','.css','.js','.json','.webmanifest')}
(out/'checksums.json').write_text(json.dumps({'commit':head,'files':manifest},ensure_ascii=False,indent=2))
report('archive','pass',hashed_files=len(manifest),history=git('log','-10','--format=%h %cs').splitlines(),independent_backup='not configured')
missing=[p for p in public if not Path(p).is_file()]
report('preflight','fail' if missing else 'pass',missing_public_pages=missing,scope='static preflight; full isolated browser suites are existing workflows')
report('radar','manual',local_news=[{'page':str(p),'last_commit':git('log','-1','--format=%cs','--',str(p))} for p in pages if p.name.startswith('news')],scope='local editorial freshness, not official game update monitoring')
class Opinions(HTMLParser):
    def __init__(self):
        super().__init__();self.depth=0;self.cards=0;self.links=[];self.found=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='section' and a.get('id')=='player-opinions':self.depth=1;self.found=True
        elif tag=='section' and self.depth:self.depth+=1
        if self.depth and tag=='article':self.cards+=1
        if self.depth and tag=='a' and a.get('href','').startswith(('https://','http://')):
            u=urllib.parse.urlsplit(a['href'])
            self.links.append(urllib.parse.urlunsplit((u.scheme,u.netloc,u.path,'','')))
    def handle_endtag(self,tag):
        if tag=='section' and self.depth:self.depth-=1
facts=[]
for p in pages:
    if not p.name.startswith('hero-') or p.name=='hero-generations.html':continue
    q=Opinions();q.feed(texts.get(str(p),''))
    if q.found:facts.append({'page':str(p),'cards':q.cards,'source_links':q.links,'needs_review':q.cards<3 or len(q.links)<q.cards})
report('facts','manual',dossiers=facts,needs_structure_review=sum(x['needs_review'] for x in facts),scope='source inventory, not verification of actual quotes or RU mechanics')
report('analytics','pass',public_pages=len(public),largest_public_html=sorted([{'page':p,'bytes':Path(p).stat().st_size} for p in public if Path(p).is_file()],key=lambda x:-x['bytes'])[:15],visitor_statistics='not connected')
a=Path('home-foundation-bundle-v1068.css');b=Path('home-portal-bundle-v1067.css');c=Path('home-foundation-portal-v1.css')
sync=all(p.is_file() for p in (a,b,c)) and c.read_text().endswith(a.read_text()+'\n'+b.read_text()+'\n')
report('sync','pass' if sync else 'review',home_bundle_matches=sync,scope='source drift only; no automatic merging')
repo=os.getenv('GITHUB_REPOSITORY','');token=os.getenv('GH_TOKEN','');runs={}
for workflow in sorted({m['source'] for m in registry if not m['source'].startswith('local:')}):
    if not re.fullmatch(r'[a-zA-Z0-9_.-]+\.yml',workflow):continue
    if not repo or not token:runs[workflow]={'status':'unknown'};continue
    try:
        url='https://api.github.com/repos/'+repo+'/actions/workflows/'+workflow+'/runs?per_page=5&branch=main'
        request=urllib.request.Request(url,headers={'Authorization':'Bearer '+token,'Accept':'application/vnd.github+json','User-Agent':'SovStaff'})
        with urllib.request.urlopen(request,timeout=12) as res:rr=json.load(res).get('workflow_runs',[])
        exact=next((x for x in rr if x.get('head_sha')==head),None)
        r=exact or (rr[0] if rr else {})
        runs[workflow]={'status':r.get('conclusion') or r.get('status') or 'unknown','same_commit':bool(exact),'commit':r.get('head_sha',''),'url':r.get('html_url','')}
    except Exception as e:runs[workflow]={'status':'unavailable','error_type':type(e).__name__}
report('coordinator','pass',workflow_count=len(runs),same_commit=sum(x.get('same_commit',False) for x in runs.values()))
lines=['# 🦉 СовШтаб SOVA58','','Версия: '+head[:12],'','| Модуль | Задача | Состояние |','|---|---|---|']
for m in registry:
    s=m['source']
    if s.startswith('local:'):status=reports.get(s[6:],{}).get('status','unknown')
    else:
        r=runs.get(s,{})
        status=r.get('status','unknown')+(' (эта версия)' if r.get('same_commit') else ' (другая версия или нет результата)')
    lines.append('| '+m['name']+' | '+m['task']+' | '+status+' |')
lines+=['','review/manual требуют проверки человеком. Успех общего workflow не доказывает проверку каждого утверждения.','Никакие файлы не удалены. Отчёт не содержит статистики посетителей, ключей или данных пользователей.']
(out/'summary.md').write_text('\n'.join(lines)+'\n')
(out/'report.json').write_text(json.dumps({'commit':head,'modules':registry,'local':reports,'workflows':runs},ensure_ascii=False,indent=2))
print('SOVSTAFF_TOTAL',json.dumps({'modules':len(registry),'local_checks':len(reports),'workflow_groups':len(runs),'public_pages':len(public),'unused_candidates':len(unused),'duplicate_groups':len(duplicates)},ensure_ascii=False))
if any(r['status']=='fail' for r in reports.values()):raise SystemExit(1)
