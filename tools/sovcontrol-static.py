#!/usr/bin/env python3
"""Read-only static QA. Never emit matching secret values."""
import concurrent.futures as cf
import html,json,os,re,subprocess,urllib.parse as u,urllib.request as req,urllib.error as err
from collections import defaultdict,Counter
from html.parser import HTMLParser
from pathlib import Path
import xml.etree.ElementTree as ET
import hashlib
ORIGIN="https://belaya-mgla-sova58.github.io"
OUT=Path("sovcontrol-report/static");OUT.mkdir(parents=True,exist_ok=True)
tracked=set(subprocess.check_output(["git","ls-files","-z"]).decode().split("\0"))-{""}
issues=[]
def add(kind,page,detail,level="review"):
    issues.append(dict(category=kind,page=page,detail=detail,severity=level))
def resolve(ref,page):
    try:
        t=u.urlsplit(u.urljoin(ORIGIN+"/"+page,ref))
        if t.scheme not in ("http","https"):return None
        if t.hostname!="belaya-mgla-sova58.github.io":return ("external",t)
        p=u.unquote(t.path).lstrip("/") or "index.html"
        if p not in tracked and p.rstrip("/")+"/index.html" in tracked:p=p.rstrip("/")+"/index.html"
        if p not in tracked and p+".html" in tracked:p+=".html"
        return ("local",p,u.unquote(t.fragment))
    except ValueError:return None
class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True);self.refs=[];self.ids=set();self.duplicate_ids=set();self.title="";self.h1=0;self.description="";self.canonical=[];self.robots="";self.in_title=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if a.get("id"):
            if a["id"] in self.ids:self.duplicate_ids.add(a["id"])
            self.ids.add(a["id"])
        if a.get("name") and tag=="a":self.ids.add(a["name"])
        if tag=="title":self.in_title=True
        if tag=="h1":self.h1+=1
        if tag=="meta":
            name=(a.get("name") or "").lower()
            if name=="description":self.description=a.get("content") or ""
            if name=="robots":self.robots=a.get("content") or ""
        if tag=="link" and "canonical" in (a.get("rel") or "").lower().split():self.canonical.append(a.get("href") or "")
        if tag in ("a","img","link","script","iframe","video","audio","source","track","object"):
            for key in ("href","src","poster"):
                if a.get(key):self.refs.append((tag,a[key]))
        if tag=="object" and a.get("data"):self.refs.append((tag,a["data"]))
        if tag in ("img","source") and a.get("srcset") and not a["srcset"].startswith("data:"):
            self.refs.extend((tag,v.strip().split()[0]) for v in a["srcset"].split(",") if v.strip())
    def handle_endtag(self,tag):
        if tag=="title":self.in_title=False
    def handle_data(self,data):
        if self.in_title:self.title+=data
sitemap=set()
for xml in ("sitemap.xml","sitemap-owl.xml"):
    if xml not in tracked:continue
    try:
        for loc in ET.parse(xml).findall(".//{*}loc"):
            r=resolve((loc.text or "").strip(),"index.html")
            if not r or r[0]!="local":add("seo",xml,"Неожиданный адрес в sitemap");continue
            sitemap.add(r[1])
            if r[1] not in tracked:add("sitemap",xml,"Отсутствует "+r[1],"error")
    except Exception as e:add("sitemap",xml,type(e).__name__,"error")
pages={}
for p in sorted(x for x in tracked if x.endswith(".html") and not x.startswith(("security/","tools/","scripts/"))):
    try:
        parser=Page();parser.feed(Path(p).read_text(encoding="utf-8",errors="replace"));pages[p]=parser
    except Exception as e:add("html",p,type(e).__name__,"error")
external=defaultdict(set);image_refs=defaultdict(set);titles=defaultdict(list);descriptions=defaultdict(list)
for p,parser in pages.items():
    published=p in sitemap
    if published:
        if not parser.title.strip():add("seo",p,"Пустой title","error")
        else:titles[" ".join(parser.title.lower().split())].append(p)
        if not parser.description.strip():add("seo",p,"Нет meta description")
        else:descriptions[" ".join(parser.description.lower().split())].append(p)
        if parser.h1!=1:add("seo",p,f"Количество h1: {parser.h1}")
        if "noindex" in parser.robots.lower():add("seo",p,"noindex при наличии в sitemap","error")
        if len(parser.canonical)!=1:add("seo",p,f"Количество canonical: {len(parser.canonical)}")
        else:
            r=resolve(parser.canonical[0],p)
            if not r or r[0]!="local" or r[1]!=p:add("seo",p,"Canonical указывает не на эту страницу; проверить намерение")
        if parser.duplicate_ids:add("html",p,"Повтор ID: "+", ".join(sorted(parser.duplicate_ids)[:15]))
    for tag,value in parser.refs:
        if value.startswith(("data:","blob:","javascript:","mailto:","tel:","$"+"{","{{")):continue
        r=resolve(value,p)
        if not r:continue
        if r[0]=="local":
            dest,fragment=r[1:]
            if dest not in tracked:add("broken-link" if tag=="a" else "missing-asset",p,tag+" → "+dest,"error")
            elif tag=="a" and fragment and dest in pages and fragment not in pages[dest].ids:add("anchor",p,dest+"#"+fragment+" (возможен динамический ID)")
            if re.search(r"\.(png|jpe?g|webp|gif|avif|svg)$",dest,re.I):image_refs[dest].add(p)
        elif published and tag=="a":
            t=r[1]
            if not t.hostname or t.username or t.password or t.query or re.search(r"/(logout|delete|unsubscribe|confirm|action)(/|$)",t.path,re.I):continue
            external[u.urlunsplit((t.scheme,t.netloc,t.path,"",""))].add(p)
for kind,groups in (("duplicate-title",titles),("duplicate-description",descriptions)):
    for ps in groups.values():
        if len(ps)>1:add(kind,ps[0],", ".join(ps))
hashes=defaultdict(list)
for p in sorted(sitemap&tracked):
    if p.endswith(".html"):hashes[hashlib.sha256(Path(p).read_bytes()).hexdigest()].append(p)
for ps in hashes.values():
    if len(ps)>1:add("duplicate-page",ps[0],", ".join(ps))
for f in sorted(tracked):
    if re.search(r"\.(png|jpe?g|webp|gif|avif|svg)$",f,re.I):
        size=Path(f).stat().st_size
        if size>500*1024:add("heavy-image",f,f"{size/1024:.0f} KiB; страниц со ссылкой: {len(image_refs[f])}; порог 500 KiB")
def probe(url):
    for method in ("HEAD","GET"):
        try:
            headers={"User-Agent":"SovControl/1.0 link audit"}
            if method=="GET":headers["Range"]="bytes=0-1023"
            with req.urlopen(req.Request(url,method=method,headers=headers),timeout=7) as r:return url,r.status
        except err.HTTPError as e:
            if method=="HEAD" and e.code in (403,405,429,501):continue
            return url,e.code
        except Exception:return url,0
    return url,0
with cf.ThreadPoolExecutor(max_workers=10) as pool:
    for url,status in pool.map(probe,sorted(external)):
        if status in (404,410):add("external-link",", ".join(sorted(external[url])[:4]),f"HTTP {status}: {url}","error")
        elif not status or status>=400:add("external-unconfirmed",", ".join(sorted(external[url])[:4]),f"HTTP {status or 'unreachable'}: {url}")
patterns={
 "private-key":r"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----",
 "github-token":r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b",
 "aws-access-key":r"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b",
 "openai-key":r"\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{32,}\b",
 "stripe-secret":r"\bsk_live_[A-Za-z0-9]{16,}\b",
 "slack-token":r"\bxox[baprs]-[A-Za-z0-9-]{15,}\b",
 "google-api-key":r"\bAIza[0-9A-Za-z_-]{35}\b",
 "telegram-bot-token":r"\b[0-9]{8,12}:[A-Za-z0-9_-]{35}\b",
}
for f in sorted(tracked):
    if f=="tools/sovcontrol-static.py" or not re.search(r"\.(html?|js|mjs|cjs|jsonc?|ya?ml|env|txt|md|py|pem|key|toml)$|(^|/)\.env",f,re.I):continue
    try:
        if Path(f).stat().st_size>8*1024*1024:continue
        for line_num,line in enumerate(Path(f).read_text(errors="replace").splitlines(),1):
            for name,pat in patterns.items():
                if re.search(pat,line):add("possible-secret",f,f"Строка {line_num}, тип {name}; значение скрыто")
    except OSError:pass
try:
    manifest=json.loads(Path("manifest-v541.webmanifest").read_text())
    for k in ("name","short_name","start_url","scope","display"):
        if not manifest.get(k):add("pwa","manifest",f"Отсутствует {k}","error")
    for size in ("192x192","512x512"):
        if not any(size in x.get("sizes","").split() and (resolve(x.get("src",""),"index.html") or ("",None))[1] in tracked for x in manifest.get("icons",[])):add("pwa","manifest",f"Нет файла иконки {size}","error")
except Exception as e:add("pwa","manifest",type(e).__name__,"error")
counts=Counter(x["category"] for x in issues)
report={"html_files":len(pages),"indexed_pages":len(sitemap),"external_links_checked":len(external),"counts":counts,"issues":issues}
(OUT/"results.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
(OUT/"report.html").write_text('<!doctype html><meta charset="utf-8"><title>СовКонтроль</title><style>body{font:16px/1.5 system-ui;background:#19191d;color:#eee;margin:24px}details{margin:12px;padding:12px;background:#302d31}summary{cursor:pointer;color:#e9c995}li{overflow-wrap:anywhere}</style><h1>🦉 СовКонтроль — технический аудит</h1><p>HTML: '+str(len(pages))+'; sitemap: '+str(len(sitemap))+'; внешние ссылки: '+str(len(external))+'</p>'+''.join('<details><summary>'+html.escape(k)+' ('+str(n)+')</summary><ul>'+''.join('<li><b>'+html.escape(x["page"])+'</b>: '+html.escape(x["detail"])+'</li>' for x in issues if x["category"]==k)+'</ul></details>' for k,n in counts.items()))
summary=f"## 🦉 Технический аудит\n\nHTML: {len(pages)} · sitemap: {len(sitemap)} · внешних ссылок: {len(external)}\n\n| Категория | Замечания |\n|---|---:|\n"+''.join(f"| {k} | {n} |\n" for k,n in counts.items())
if os.getenv("GITHUB_STEP_SUMMARY"):
    with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:f.write(summary)
print(summary)
