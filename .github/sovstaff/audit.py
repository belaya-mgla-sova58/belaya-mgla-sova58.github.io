#!/usr/bin/env python3
"""Read-only SovStaff inventory and coordination. Never edits the portal."""
import collections, datetime, hashlib, json, os, re, subprocess, urllib.request, urllib.parse, xml.etree.ElementTree as ET, zipfile, io
from pathlib import Path
from html.parser import HTMLParser
OUT=Path('sovstaff-report'); OUT.mkdir(exist_ok=True)
def git(*args): return subprocess.check_output(['git',*args]).decode('utf-8')
head=git('rev-parse','HEAD').strip()
repo=os.environ.get('GITHUB_REPOSITORY','belaya-mgla-sova58/belaya-mgla-sova58.github.io')
token=os.environ.get('GH_TOKEN','')
run_id=os.environ.get('GITHUB_RUN_ID','')
base='https://api.github.com/repos/'+repo
def get(url,auth=False):
    headers={'User-Agent':'SOVA58-SovStaff/1.0','Accept':'application/json'}
    if auth and token: headers['Authorization']='Bearer '+token
    with urllib.request.urlopen(urllib.request.Request(url,headers=headers),timeout=15) as response:
        return response.read(12_000_000)
def api(path): return json.loads(get(base+path,True))
def dump(name,obj): (OUT/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def cell(v): return str(v).replace('|','\\|').replace('\n',' ')
tracked=set(git('ls-files','-z').split('\0'))-{''}
public=set()
for node in ET.parse('sitemap.xml').getroot().iter():
    if node.tag.rsplit('}',1)[-1]=='loc':
        u=urllib.parse.urlsplit(node.text or '')
        if u.netloc=='belaya-mgla-sova58.github.io': public.add(urllib.parse.unquote(u.path).lstrip('/') or 'index.html')
class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids=[]; self.links=[]; self.images=[]; self.schema=[]; self.current=None; self.sections=[]; self.h1=0
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if a.get('id'): self.ids.append(a['id'])
        if tag=='a' and a.get('href'): self.links.append(a['href'])
        if tag=='img': self.images.append(a)
        if tag=='h1': self.h1+=1
        if tag=='section' and a.get('id'):self.sections.append(a['id'])
        if tag=='script' and a.get('type','').lower()=='application/ld+json':self.current=[]
    def handle_data(self,data):
        if self.current is not None:self.current.append(data)
    def handle_endtag(self,tag):
        if tag=='script' and self.current is not None:self.schema.append(''.join(self.current));self.current=None
pages={}; findings=[]
def add(module,level,file,detail):
    findings.append({'module':module,'level':level,'file':file,'detail':detail})
for name in sorted(public):
    if name not in tracked or not Path(name).is_file():
        add('СовАрхитектор','error',name,'Страница sitemap отсутствует');continue
    try:
        p=Page();p.feed(Path(name).read_text(encoding='utf-8'));pages[name]=p
        for raw in p.schema:
            try:json.loads(raw)
            except ValueError:add('СовДетектив','error',name,'Некорректный JSON-LD')
        for ident,n in collections.Counter(p.ids).items():
            if n>1:add('СовДетектив','review',name,'Дублированный id: '+ident)
        missing=sum('alt' not in a for a in p.images)
        if missing:add('СовКомфорт','review',name,'Изображений без alt: '+str(missing))
    except (OSError,ValueError) as e:add('СовАрхитектор','error',name,type(e).__name__)
catalog=pages.get('hero-generations.html')
hero_paths=sorted({urllib.parse.urlsplit(h).path for h in (catalog.links if catalog else []) if re.fullmatch(r'hero-[a-z0-9-]+\.html',urllib.parse.urlsplit(h).path) and urllib.parse.urlsplit(h).path not in ('hero-generations.html','hero-gear.html')})
hero_rows=[]
for name in hero_paths:
    if name not in tracked:
        add('СовРевизор','error',name,'Досье отсутствует');continue
    raw=Path(name).read_text(encoding='utf-8')
    p=pages.get(name)
    if not p:p=Page();p.feed(raw)
    if 'id="player-opinions"' not in raw:
        add('СовРевизор','review',name,'Нет раздела мнений')
    main=re.search(r'<main\b[^>]*>[\s\S]*?</main>',raw,re.I)
    if main and re.search(r'<[^>]*class=["\'][^"\']*(?:elite-stamp|secret-stamp|polar-stamp)[^"\']*["\']',main.group(),re.I):
        add('СовРевизор','review',name,'В досье вернулась печать')
    block=re.search(r'<section\b[^>]*id=["\']player-opinions["\'][^>]*>[\s\S]*?</section>',raw,re.I)
    urls=[]
    if block:
        q=Page();q.feed(block.group());urls=[h for h in q.links if urllib.parse.urlsplit(h).scheme in ('https','http')]
    if not urls:add('СовФактчекер','review',name,'Нет распознанных внешних ссылок в разделе мнений; проверить вручную')
    hero_rows.append({'page':name,'source_links':len(urls),'sources':sorted(set(urls)),'claims_verified':False})
dump('hero-source-inventory.json',hero_rows)
# Detect generated bundle drift without altering CSS.
bundle=Path('home-foundation-portal-v1.css')
parts=[Path('home-foundation-bundle-v1068.css'),Path('home-portal-bundle-v1067.css')]
if bundle.exists() and all(p.exists() for p in parts):
    expected=parts[0].read_text(encoding='utf-8')+'\n'+parts[1].read_text(encoding='utf-8')+'\n'
    if not bundle.read_text(encoding='utf-8').endswith(expected):
        add('СовСинхронизатор','review',str(bundle),'Объединённый CSS расходится с исходниками')
# Conservative unused-file candidates. Basename mentions in all tracked source files,
# including scripts, count as references. Dynamic references are not proven by this scan.
assets=[p for p in tracked if p.startswith('assets/') and Path(p).suffix.lower() in ('.png','.jpg','.jpeg','.webp','.svg','.gif','.avif')]
names={Path(p).name for p in assets}
mentioned=set()
for name in sorted(tracked):
    p=Path(name)
    if p.suffix.lower() not in ('.html','.css','.js','.json','.mjs','.cjs','.webmanifest','.xml','.md','.py','.yml','.yaml'):continue
    try:
        if p.stat().st_size>8_000_000:continue
        s=p.read_text(encoding='utf-8')
    except (OSError,UnicodeError):continue
    # Match filenames, including spaces, from a precompiled literal name index in manageable batches.
    for match in re.finditer(r'[^"\'<>()[\]{};,/\\\n\r\t=]+\.(?:png|jpe?g|webp|svg|gif|avif)\b',s,re.I):
        value=urllib.parse.unquote(match.group()).strip()
        if value in names:mentioned.add(value)
        # Common CSS/JS prefixes or whitespace can precede a name.
        for candidate in (value.rsplit(':',1)[-1].strip(),value.rsplit(' ',1)[-1]):
            if candidate in names:mentioned.add(candidate)
orphans=sorted(p for p in assets if Path(p).name not in mentioned)
# Identical Git blob IDs prove byte-identical tracked files, not that deletion is safe.
groups=collections.defaultdict(list)
for row in git('ls-tree','-r','-z','HEAD').split('\0'):
    if not row or '\t' not in row:continue
    meta,name=row.split('\t',1)
    if name in assets:groups[meta.split()[-1]].append(name)
duplicates=[v for v in groups.values() if len(v)>1]
# Recheck tentative orphan and duplicate names literally, including URL-encoded paths.
# Report exact reference locations rather than assuming byte-identical assets are interchangeable.
watch=set(orphans)|{p for group in duplicates for p in group}
watch_names={Path(p).name for p in watch}
literal=re.compile(r'(?<![\w.-])(?:'+ '|'.join(re.escape(n) for n in sorted(watch_names,key=len,reverse=True))+r')(?![\w.-])') if watch_names else None
reference_files=collections.defaultdict(set)
for name in sorted(tracked):
    p=Path(name)
    if p.suffix.lower() not in ('.html','.css','.js','.json','.mjs','.cjs','.webmanifest','.xml','.md','.py','.yml','.yaml'):continue
    try:
        if p.stat().st_size>8_000_000:continue
        s=urllib.parse.unquote(p.read_text(encoding='utf-8'))
    except (OSError,UnicodeError):continue
    if literal:
        for m in literal.finditer(s):reference_files[m.group()].add(name)
confirmed_references=[p for p in orphans if reference_files[Path(p).name]]
orphans=[p for p in orphans if not reference_files[Path(p).name]]
protected=[]
candidates=[]
for p in orphans:
    name=Path(p).name
    # Originals and old artwork are rollback candidates, not garbage.
    if name.startswith(('silver-branch-','owl-silver-','winter-reference-','winter-siege-section-icon-','calc-chief-gear-','calc-fire-furnace-','gos58-vs64-cover','k-vam-ogonek-banner','cosmic-nebula-','space-purple-nebula-')):
        protected.append({'path':p,'bytes':Path(p).stat().st_size,'reason':'Резервная иллюстрация или предыдущая версия оформления; сохранить до отдельного решения'})
    else:candidates.append({'path':p,'bytes':Path(p).stat().st_size,'reason':'Литеральная ссылка не найдена; динамические обращения не исключены'})
duplicate_details=[{'files':[{'path':p,'bytes':Path(p).stat().st_size,'reference_files':sorted(reference_files[Path(p).name])} for p in group],'action':'keep; identical bytes do not prove interchangeable public URLs'} for group in duplicates]
dump('cleaner.json',{'unreferenced_candidates':orphans,'byte_identical_groups':duplicates,'literal_reference_recovered':confirmed_references,'protected_rollback_assets':protected,'manual_review_candidates':candidates,'duplicate_details':duplicate_details,'automatic_deletion':False,'candidate_bytes':sum(Path(p).stat().st_size for p in orphans),'warning':'Кандидаты, не разрешение на удаление. Динамические ссылки и резервные оригиналы могут быть нужны.'})
print('SOVCLEAN_TOTAL',json.dumps({'candidates':len(orphans),'protected':len(protected),'manual_review':len(candidates),'literal_reference_recovered':len(confirmed_references),'duplicate_groups':len(duplicates)},ensure_ascii=False),flush=True)
# Recovery inventory, not a second off-site backup.
manifest={}
for name in sorted(tracked):
    if name in public or name in ('robots.txt','sitemap.xml','service-worker.js','sova-search-catalog-v2.json') or (name.startswith('.github/workflows/') and name.endswith('.yml')):
        try:manifest[name]=hashlib.sha256(Path(name).read_bytes()).hexdigest()
        except OSError:pass
dump('archive-manifest.json',{'commit':head,'sha256':manifest,'restore':'Use git history and verify this manifest. This is not an off-site backup.'})
# Storefront metadata only. Never infer RU availability from global store release.
radar={'source':'https://apps.apple.com/us/app/whiteout-survival/id6443575749','status':'unavailable','scope':'App Store US; not RU game state schedule'}
try:
    d=json.loads(get('https://itunes.apple.com/lookup?id=6443575749&country=us'))
    a=d['results'][0]
    if int(a['trackId'])!=6443575749:raise ValueError('trackId')
    radar.update(status='checked',version=str(a.get('version','')),release_date=str(a.get('currentVersionReleaseDate','')),title=str(a.get('trackName','')))
except Exception as e:radar['reason']=type(e).__name__
# Compare with last successful report if available; missing baseline is explicit.
try:
    prior=api('/actions/workflows/sovstaff.yml/runs?status=success&per_page=5').get('workflow_runs',[])
    for run in prior:
        if str(run['id'])==run_id:continue
        arts=api('/actions/runs/'+str(run['id'])+'/artifacts').get('artifacts',[])
        item=next((x for x in arts if x['name']=='sovstaff-report' and not x.get('expired')),None)
        if not item:continue
        with zipfile.ZipFile(io.BytesIO(get(base+'/actions/artifacts/'+str(item['id'])+'/zip',True))) as z:
            prev=json.loads(z.read('radar.json'))
        if prev.get('status')=='checked' and radar['status']=='checked':
            radar['previous_version']=prev.get('version')
            radar['version_changed']=prev.get('version')!=radar.get('version')
            break
except Exception as e:radar['comparison_note']='Предыдущий отчёт недоступен: '+type(e).__name__
dump('radar.json',radar)
# Read existing jobs rather than launching a duplicate suite.
workflows={
 'technical':'sovcontrol.yml','full':'full-site-audit-20261122.yml','visual':'sova-visual-audit.yml',
 'responsive':'responsive-matrix-20261122.yml','calc':'sova-calculator-tests.yml','smoke':'qa-smoke-20261122.yml',
 'quality':'portal-quality.yml','static':'static-links-audit-20261122.yml','speed':'lighthouse-audit-20261122.yml',
 'decor':'sovcontrol-decor-quality.yml','image-review':'sovcontrol-image-review.yml','security':'check-secure-counters.yml'
}
runs={}
for key,filename in workflows.items():
    try:
        items=api('/actions/workflows/'+filename+'/runs?branch=main&per_page=5').get('workflow_runs',[])
        r=next((x for x in items if x.get('head_sha')==head),None)
        if not r:r=next(iter(items),None)
        runs[key]={'file':filename,'status':r.get('status') if r else 'no-run','conclusion':r.get('conclusion') if r else None,'sha':r.get('head_sha') if r else None,'url':r.get('html_url') if r else 'https://github.com/'+repo+'/actions/workflows/'+filename}
    except Exception as e:runs[key]={'file':filename,'status':'unavailable','reason':type(e).__name__,'url':'https://github.com/'+repo+'/actions/workflows/'+filename}
try:
    remote=api('/git/ref/heads/main')['object']['sha']
    if remote!=head:add('СовСинхронизатор','review','main','Появилась новая ревизия; отчёт относится к '+head[:12])
except Exception:add('СовСинхронизатор','review','main','Не удалось сверить текущую ревизию')
dump('workflow-status.json',runs)
dump('findings.json',findings)
modules=[
 ('СовАрхитектор','Структура sitemap, локальные ссылки','static'),
 ('СовОптимизатор / СовУскоритель','Lighthouse, вес ресурсов и кандидаты сжатия','speed,decor,image-review'),
 ('СовДетектив','JSON-LD, повторяющиеся ID и скрытые дефекты','technical,smoke'),
 ('СовЧистильщик','Кандидаты неиспользуемых файлов и точные дубликаты; без удаления',''),
 ('СовСтраж','Защита счётчиков, зависимости, тестовая база','technical,security'),
 ('СовАрхивариус','Контрольные суммы, ревизия и восстановление через Git',''),
 ('СовЛаборатория / СовТест','Тесты функций; существующие тестовые сценарии','smoke,calc'),
 ('СовМобильник','Семь ширин, меню и переполнения','responsive'),
 ('СовНавигатор','Меню, поиск, ссылки и сценарии переходов','quality,technical'),
 ('СовРадар','Версия App Store и дата; RU отдельно',''),
 ('СовФактчекер','Инвентаризация ссылок на отзывы; смысловая сверка человеком','content'),
 ('СовНаблюдатель / СовДизайнер','Сравнение скриншотов, визуальные замечания','visual'),
 ('СовАналитик','Статистика структуры сайта; посещаемость не подключена',''),
 ('СовСинхронизатор','Ревизии отчётов и совпадение сборки CSS',''),
 ('СовКомфорт','Alt, читаемость, контраст и доступность','visual,responsive'),
 ('СовРевизор','Досье, повторные проверки и возврат старых ошибок','full,smoke'),
 ('СовРедактор / СовЭксперт / СовПоиск','Содержание, источники, индексы','technical'),
 ('СовМатематик / Ревизор калькуляторов','Формулы и сценарии сохранения','calc'),
 ('СовКоординатор','Объединение статусов и приоритетов в СовШтабе','')
]
def status(k):
    if k=='content':k='technical'
    r=runs[k]; state=r.get('conclusion') or r['status']
    suffix='' if r.get('sha')==head else ' (другая ревизия или неизвестно)'
    return '['+cell(state)+']('+r['url']+')'+suffix
errors=sum(x['level']=='error' for x in findings)
reviews=sum(x['level']=='review' for x in findings)
lines=['# 🦉 СовШтаб SOVA58','',f'Ревизия: `{head}`. Отчёт только для чтения; публичный репозиторий, не помещать персональные данные или секреты.','',f'Страниц sitemap: **{len(public)}**; прочитано: **{len(pages)}**; досье: **{len(hero_paths)}**; ошибки: **{errors}**; замечания: **{reviews}**.','',f'СовЧистильщик: {len(orphans)} кандидатов без найденных ссылок, {len(duplicates)} групп одинаковых файлов. Не удалять автоматически.',f'СовАрхивариус: {len(manifest)} контрольных сумм; Git-история, не внешняя резервная копия.',f'СовРадар: {radar.get("version","не получена")} / {radar.get("release_date","не получена")}; статус {radar["status"]}; RU-расписание не подтверждено.','', '| Сова | Работа | Отчёт существующей проверки |','|---|---|---|']
for name,role,keys in modules:lines.append('| '+cell(name)+' | '+cell(role)+' | '+(', '.join(status(k) for k in keys.split(',')) if keys else 'Собственный отчёт СовШтаба')+' |')
lines+=['','## Приоритеты','Ошибки первыми, затем замечания. Сторонние комментарии и игровые цифры не считать проверенными только по наличию ссылки.']
for item in sorted(findings,key=lambda x:(x['level']!='error',x['module'],x['file']))[:35]:
    lines.append('- '+cell(item['level'])+' · '+cell(item['module'])+' · '+cell(item['file'])+': '+cell(item['detail']))
lines+=['','Полные списки: findings.json, cleaner.json, hero-source-inventory.json, archive-manifest.json, radar.json, workflow-status.json.']
report='\n'.join(lines)+'\n'
(OUT/'summary.md').write_text(report,encoding='utf-8')
if os.environ.get('GITHUB_STEP_SUMMARY'):
    with open(os.environ['GITHUB_STEP_SUMMARY'],'a',encoding='utf-8') as f:f.write(report)
print('SOVSTAFF_TOTAL',json.dumps({'pages':len(pages),'heroes':len(hero_paths),'errors':errors,'reviews':reviews,'duplicate_groups':len(duplicates),'unreferenced_candidates':len(orphans),'modules':len(modules),'radar':radar['status']},ensure_ascii=False))
# A report can contain real issues: fail on definite static errors, never on a heuristic.
raise SystemExit(1 if errors else 0)
