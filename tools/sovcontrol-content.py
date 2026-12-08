#!/usr/bin/env python3
"""Read-only content/data/search audit. Editorial heuristics are review, not factual verdicts."""
import collections, json, re, subprocess, datetime
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
ROOT=Path.cwd()
OUT=ROOT/'sovcontrol-report'/'content'
OUT.mkdir(parents=True,exist_ok=True)
tracked=set(subprocess.check_output(['git','ls-files','-z']).decode().split('\0'))
findings=[]
def add(module,level,file,code,detail):
    findings.append(dict(module=module,level=level,file=str(file),code=code,detail=str(detail)))
class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip=0; self.text=[]; self.title=[]; self.in_title=False
        self.ids=[]; self.links=[]; self.data=[]; self.json_script=False; self.current=[]
        self.h1=0; self.lang=''; self.meta={}; self.headers=[]; self.prose=[]; self.segment=[]
    def boundary(self):
        if self.segment:self.prose.append(''.join(self.segment));self.segment=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in ('title','head','body','main','section','article','div','p','h1','h2','h3','h4','h5','h6','nav','a','li','ul','ol','td','th','tr','button','summary','details','header','footer','br','hr','blockquote','script','style'):self.boundary()
        if tag=='html': self.lang=a.get('lang','')
        if a.get('id'): self.ids.append(a['id'])
        if tag=='a' and a.get('href'): self.links.append(a['href'])
        if tag=='meta' and a.get('name'): self.meta[a['name'].lower()]=a.get('content','')
        if tag=='h1': self.h1+=1
        if tag=='title': self.in_title=True
        if tag in ('script','style'):
            self.skip+=1
            if tag=='script' and a.get('type')=='application/json':
                self.json_script=True; self.current=[]
    def handle_endtag(self,tag):
        if tag in ('title','head','body','main','section','article','div','p','h1','h2','h3','h4','h5','h6','nav','a','li','ul','ol','td','th','tr','button','summary','details','header','footer','br','hr','blockquote','script','style'):self.boundary()
        if tag=='title': self.in_title=False
        if tag in ('script','style'):
            self.skip=max(0,self.skip-1)
            if tag=='script' and self.json_script:
                self.data.append(''.join(self.current)); self.json_script=False
    def handle_data(self,data):
        if self.json_script:self.current.append(data)
        if self.in_title:self.title.append(data)
        if not self.skip:self.text.append(data);self.segment.append(data)
def read_page(path):
    p=Page();p.feed(Path(path).read_text(encoding='utf-8'));p.boundary();return p
import xml.etree.ElementTree as ET
public=set()
for node in ET.parse('sitemap.xml').getroot().iter():
    if node.tag.endswith('}loc') or node.tag=='loc':
        u=urlsplit(node.text or '')
        if u.netloc=='belaya-mgla-sova58.github.io': public.add(unquote(u.path).lstrip('/') or 'index.html')
pages={}
for name in sorted(public):
    if name not in tracked or not Path(name).is_file():
        add('СовРевизор','error',name,'sitemap-missing','Нет файла из sitemap');continue
    try: p=read_page(name);pages[name]=p
    except Exception as e:
        add('СовРедактор','error',name,'parse',e);continue
    if not p.lang.startswith('ru'):add('СовРедактор','review',name,'lang',p.lang or 'нет lang')
    for k,n in collections.Counter(p.ids).items():
        if n>1:add('СовРевизор','review',name,'duplicate-id',f'{k}: {n}')
    text=' '.join(p.text)
    if '\ufffd' in text:add('СовРедактор','error',name,'encoding','Символ замены Unicode')
    if re.search(r'\b(?:TODO|FIXME|Lorem ipsum|TBD)\b',text,re.I):add('СовРедактор','review',name,'placeholder','Возможный черновой текст')
    # Compare within a continuous text block, not concatenated headings, cards, table cells or links.
    for block in p.prose:
        # Keep the deliberately repeated lyric in the author's story.
        if name=='creative-boss-little-furnace.html':block=block.replace('пиво пиво пиво пиво','')
        for m in re.finditer(r'\b([А-Яа-яЁё]{4,})\s+\1\b',block,re.I):
            add('СовРедактор','review',name,'repeat',m.group(0)+' | '+block[max(0,m.start()-55):m.end()+55].strip())
    if not p.meta.get('description','').strip():add('СовПоиск','review',name,'description','Проверить описание')
    for h in p.links:
        u=urlsplit(h)
        if u.scheme or u.netloc or not u.fragment:continue
        target=unquote(u.path).lstrip('/') or name
        if target==name and unquote(u.fragment) not in p.ids:
            add('СовПоиск','review',name,'anchor',h)
    for raw in p.data:
        try: d=json.loads(raw)
        except Exception as e:add('СовЭксперт','error',name,'invalid-json',e);continue
        if not isinstance(d,dict) or 'records' not in d:continue
        rows=d['records']
        if not isinstance(rows,list):add('СовЭксперт','error',name,'records-type','records должен быть массивом');continue
        ids=[r.get('id') for r in rows if isinstance(r,dict)]
        if len(set(ids))!=len(ids) or None in ids:add('СовЭксперт','error',name,'record-id','Пропущенные или повторные ID')
        groups=collections.defaultdict(list)
        for r in rows:
            if not isinstance(r,dict):add('СовЭксперт','error',name,'record','Некорректная запись');continue
            groups[r.get('kind')].append(r)
            for k,v in (r.get('cost') or {}).items():
                if type(v) not in (int,float) or v<0:add('СовМатематик','error',name,'negative-cost',f"{r.get('id')}: {k}")
            if not r.get('source_url'):add('СовЭксперт','review',name,'source-missing',r.get('id'))
        for kind,rs in groups.items():
            orders=[r.get('order') for r in rs]
            if orders!=list(range(1,len(rs)+1)):add('СовЭксперт','error',name,'sequence',f'{kind}: нарушен порядок')
            for field in ('power_total','stat_total_percent'):
                vals=[r.get(field) for r in rs]
                if all(type(x) in (int,float) for x in vals) and any(b<a for a,b in zip(vals,vals[1:])):
                    add('СовЭксперт','review',name,'nonmonotonic',f'{kind}: {field}')
            pending=sum(r.get('ru_specific_verified') is not True for r in rs)
            if pending:add('СовЭксперт','review',name,'ru-verification',f'{kind}: {pending}/{len(rs)} записей не подтверждены в RU')
# Independently maintained controls from previous verified aggregate; not a new RU certification.
chief=pages.get('chief-gear-calculator.html')
if chief:
    try:
        d=next(json.loads(x) for x in chief.data if '"records"' in x)
        rows=[r for r in d['records'] if r['kind']=='gear']
        a=next(i for i,r in enumerate(rows) if r['label_ru']=='Красное С5 · этап 0')
        b=next(i for i,r in enumerate(rows) if r['label_ru']=='Красное С6 · этап 0')
        actual={k:sum(r['cost'].get(k,0) for r in rows[a+1:b+1]) for k in ('alloy','polishing_solution','design_plans','lunar_amber')}
        expected={'alloy':1000000,'polishing_solution':9900,'design_plans':1650,'lunar_amber':260}
        if b-a!=20 or actual!=expected or rows[b]['power_total']-rows[a]['power_total']!=816000:
            add('СовМатематик','error','chief-gear-calculator.html','control-C5-C6',actual)
    except Exception as e:add('СовМатематик','error','chief-gear-calculator.html','control-C5-C6',e)
# Reference checkpoints: WoS Atlas (2026-11-26), corroborated for the endpoint by
# FC Crazy and WoS Guru. These are aggregate comparisons, not RU client verification.
if chief:
    try:
        d=next(json.loads(x) for x in chief.data if '"records"' in x)
        rows=[r for r in d['records'] if r['kind']=='gear']
        keys=('alloy','polishing_solution','design_plans','lunar_amber')
        totals=tuple(sum(r['cost'].get(k,0) for r in rows) for k in keys)
        if totals!=(4310500,45330,8040,1000):add('СовМатематик','error','chief-gear-calculator.html','gear-reference-total',totals)
        charms=[r for r in d['records'] if r['kind']=='charm']
        expected=[(1,5,5,0,9),(1,40,15,0,12),(1,60,40,0,16),(1,80,100,0,19),(4,100,200,0,25),(4,120,300,0,30),(4,140,400,0,35),(4,200,400,0,40),(4,300,400,0,45),(4,420,420,0,50),(4,560,420,0,55),(5,580,450,15,64),(5,580,450,30,73),(5,600,500,45,82),(5,600,500,70,91),(5,650,550,100,100),(9,765,630,135,109),(9,1300,1130,180,118)]
        cursor=0
        for level,(n,guides,designs,secrets,stat) in enumerate(expected,1):
            segment=charms[cursor:cursor+n];cursor+=n
            vals=tuple(sum(r['cost'].get(k,0) for r in segment) for k in ('charm_guide','charm_design','charm_secrets'))
            if len(segment)!=n or vals!=(guides,designs,secrets) or segment[-1]['stat_total_percent']!=stat:
                add('СовМатематик','error','chief-gear-calculator.html','charm-reference-level',f'{level}: {vals}')
        if cursor!=len(charms):add('СовЭксперт','error','chief-gear-calculator.html','charm-reference-length',len(charms))
        print('REFERENCE_CHECKPOINTS',json.dumps({'gear_total':totals,'charm_levels':18,'charm_steps':cursor,'ru_verified':False}))
    except Exception as e:add('СовМатематик','error','chief-gear-calculator.html','reference-aggregate',e)
banned={'card-duel-58.html','guess-hero.html','owl-cafe.html','daily-chest.html'}
for name in sorted(banned&tracked):add('СовРевизор','error',name,'retired-game','Удалённая мини-игра вернулась')
for name,p in pages.items():
    for href in p.links:
        if unquote(urlsplit(href).path).lstrip('/') in banned:add('СовПоиск','error',name,'retired-game-link',href)
try:
    d=json.loads(Path('search-index.json').read_text(encoding='utf-8'))
    items=d['items']+json.loads(Path('search-index-supplement.json').read_text(encoding='utf-8'))['items'];assert isinstance(items,list) and items,'Пустой индекс'
    seen=set()
    seen_urls=set()
    for r in items:
        u=urlsplit(r.get('url',''));target=unquote(u.path).lstrip('/') or 'index.html'
        if u.netloc and u.netloc!='belaya-mgla-sova58.github.io':add('СовПоиск','review','search-index.json','external',r.get('url'));continue
        if target in banned or target not in tracked:add('СовПоиск','error','search-index.json','index-missing',target)
        if not r.get('title'):add('СовПоиск','error','search-index.json','title-empty',target)
        # A link to a specific guide section is a distinct, useful search result.
        # Validate fragment existence; only repeat exact destinations are duplicates.
        fragment=unquote(u.fragment)
        key=(target,fragment)
        if key in seen_urls:add('СовПоиск','review','search-index.json','duplicate',target+('#'+fragment if fragment else ''))
        seen_urls.add(key)
        if fragment:
            try:
                if target not in pages and target in tracked: pages[target]=read_page(target)
                if target in pages and fragment not in pages[target].ids:
                    add('СовПоиск','review','search-index.json','index-anchor',target+'#'+fragment)
            except Exception as e:
                add('СовПоиск','review','search-index.json','index-anchor-read',target)
        seen.add(target)
    for name in sorted(public-seen):add('СовПоиск','review',name,'index-coverage','Нет отдельной записи в индексе')
except Exception as e:add('СовПоиск','error','search-index.json','invalid-index',e)
# The enhanced UI uses a separate catalogue; every curated supplement destination must be present there.
try:
    advanced=json.loads(Path('sova-search-catalog-v2.json').read_text(encoding='utf-8'))['items']
    supplement=json.loads(Path('search-index-supplement.json').read_text(encoding='utf-8'))['items']
    advanced_urls=[r.get('url') for r in advanced]
    counts=collections.Counter(advanced_urls)
    for url,count in counts.items():
        if count>1:add('СовПоиск','error','sova-search-catalog-v2.json','advanced-duplicate',url)
    for item in supplement:
        if item.get('url') not in counts:add('СовПоиск','error','sova-search-catalog-v2.json','supplement-missing',item.get('url'))
    for url in advanced_urls:
        u=urlsplit(url or '');target=unquote(u.path).lstrip('/')
        if not target or target not in tracked or target in banned:
            add('СовПоиск','error','sova-search-catalog-v2.json','advanced-missing',url)
        elif u.fragment:
            if target not in pages:pages[target]=read_page(target)
            if unquote(u.fragment) not in pages[target].ids:
                add('СовПоиск','review','sova-search-catalog-v2.json','advanced-anchor',url)
except Exception as e:add('СовПоиск','error','sova-search-catalog-v2.json','invalid-advanced-index',e)
summary={'pages':len(pages),'errors':sum(x['level']=='error' for x in findings),'review':sum(x['level']=='review' for x in findings),'modules':dict(collections.Counter(x['module'] for x in findings))}
(OUT/'results.json').write_text(json.dumps({'summary':summary,'findings':findings},ensure_ascii=False,indent=2),encoding='utf-8')
lines=['# СовКонтроль: данные, тексты, поиск','',f"Страниц: {summary['pages']}; ошибок: {summary['errors']}; на ручную проверку: {summary['review']}.",'','Замечания review не означают ошибку игры; RU-сверка и орфография требуют редактора.','']
for module,count in summary['modules'].items():
    lines.append(f'- {module}: {count}')
for x in findings[:100]:lines.append(f"- [{x['level']}] {x['module']} / {x['file']}: {x['code']} — {x['detail']}")
(OUT/'summary.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print('CONTENT_TOTAL',json.dumps(summary,ensure_ascii=False))
for x in findings:
    if x['level']=='error':print('CONTENT_ERROR',json.dumps(x,ensure_ascii=False))
    elif x['level']=='review':print('CONTENT_REVIEW',json.dumps(x,ensure_ascii=False))
if summary['errors']:raise SystemExit(1)
