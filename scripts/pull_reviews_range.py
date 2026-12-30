import json,re,subprocess,sys,collections
cat=sys.argv[1]
asins=json.load(open(f'research/robot-asins-{cat}.json'))
print(cat,'products',len(asins),flush=True)
url=f"https://huggingface.co/datasets/McAuley-Lab/Amazon-Reviews-2023/resolve/main/raw/review_categories/{cat}.jsonl"
import os
out=json.load(open(f'research/reviews-amazon2023-{cat}.json')) if os.path.exists(f'research/reviews-amazon2023-{cat}.json') else []
seen={(o['asin'],o.get('date'),(o.get('text') or '')[:80]) for o in out}
offset=int(sys.argv[2]) if len(sys.argv)>2 else 0; CH=200_000_000; leftover=b''; scanned=0
while len(out)<20000:
    p=subprocess.run(['curl','-sL','--retry','3','--max-time','300','-r',f'{offset}-{offset+CH-1}',url],capture_output=True)
    data=p.stdout
    if not data:
        print('empty chunk at',offset,'rc',p.returncode,flush=True); break
    offset+=len(data)
    buf=leftover+data
    lines=buf.split(b'\n'); leftover=lines.pop()
    for line in lines:
        if not line: continue
        scanned+=1
        m=re.search(rb'"parent_asin":\s*"([^"]+)"',line)
        if not m: continue
        asin=m.group(1).decode()
        if asin not in asins: continue
        try: r=json.loads(line)
        except: continue
        key=(asin,r.get('timestamp'),(r.get('text') or '')[:80])
        if key in seen: continue
        seen.add(key)
        out.append({'asin':asin,'product':asins[asin],'rating':r.get('rating'),'title':r.get('title'),'text':(r.get('text') or '')[:500],'date':r.get('timestamp')})
        if len(out)>=20000: break
    json.dump(out,open(f'research/reviews-amazon2023-{cat}.json','w'))
    print(cat,'offset MB',offset//1000000,'scanned',scanned,'collected',len(out),flush=True)
    if len(data)<CH: break
print(cat,'done scanned',scanned,'collected',len(out),collections.Counter(o['rating'] for o in out),flush=True)
