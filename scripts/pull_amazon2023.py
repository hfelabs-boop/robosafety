import json,re,collections,sys,subprocess,os,time
kw=re.compile(r'(roomba|roborock|robot vacuum|robotic vacuum|shark.*robot|robot mower|robotic mower|pool.*robot|litter.robot|robotic cleaner|ecovacs|deebot|robovac|neato|ilife|yeedi|dreame|narwal|bobsweep|worx landroid|automower|mammotion|robotic pool)',re.I)
BASE="https://huggingface.co/datasets/McAuley-Lab/Amazon-Reviews-2023/resolve/main/raw"

def stream(url):
    for attempt in range(5):
        p=subprocess.Popen(['curl','-sL','--retry','5','--retry-delay','10','--connect-timeout','30',url],stdout=subprocess.PIPE)
        got=False
        for line in p.stdout:
            got=True
            yield line
        p.wait()
        if p.returncode==0:
            return
        print('curl rc',p.returncode,'attempt',attempt,flush=True)
        if got:
            print('partial stream; aborting to avoid duplicates',flush=True); return
        time.sleep(10)

for cat in sys.argv[1:]:
    asin_file=f'research/robot-asins-{cat}.json'
    if os.path.exists(asin_file):
        asins=json.load(open(asin_file)); print(cat,'asins from checkpoint',len(asins),flush=True)
    else:
        asins={}; n=0
        for line in stream(f"{BASE}/meta_categories/meta_{cat}.jsonl"):
            n+=1
            if n%500000==0: print(cat,'meta scanned',n,'found',len(asins),flush=True)
            if not kw.search(line.decode('utf-8','ignore')): continue
            try: r=json.loads(line)
            except: continue
            if kw.search(r.get('title') or '') and r.get('parent_asin'):
                asins[r['parent_asin']]=(r.get('title') or '')[:90]
        print(cat,'meta total',n,'products',len(asins),flush=True)
        json.dump(asins,open(asin_file,'w'))
    out_file=f'research/reviews-amazon2023-{cat}.json'
    if os.path.exists(out_file):
        out=json.load(open(out_file)); print(cat,'reviews checkpoint',len(out),flush=True)
        if len(out)>=20000: continue
    else:
        out=[]
    seen_keys={(o.get('asin'),o.get('date'),(o.get('text') or '')[:80]) for o in out}
    n=0
    for line in stream(f"{BASE}/review_categories/{cat}.jsonl"):
        n+=1
        if n%1000000==0: print(cat,'reviews scanned',n,'collected',len(out),flush=True)
        m=re.search(rb'"parent_asin":\s*"([^"]+)"',line)
        if not m: continue
        asin=m.group(1).decode()
        if asin not in asins: continue
        try: r=json.loads(line)
        except: continue
        key=(asin,r.get('timestamp'),(r.get('text') or '')[:80])
        if key in seen_keys: continue
        seen_keys.add(key)
        out.append({'asin':asin,'product':asins[asin],'rating':r.get('rating'),'title':r.get('title'),'text':(r.get('text') or '')[:500],'date':r.get('timestamp')})
        if len(out)%2000==0:
            json.dump(out,open(out_file,'w')); print(cat,'checkpoint',len(out),flush=True)
        if len(out)>=20000: break
    json.dump(out,open(out_file,'w'))
    print(cat,'reviews scanned',n,'collected',len(out),collections.Counter(o['rating'] for o in out),flush=True)
