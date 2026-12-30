import json,re,collections,datetime,html
items=[]
for f in ['research/reviews-wave1-a.json','research/reviews-wave1-b.json']:
    for i in json.load(open(f)):
        items.append({'product':i['product'],'family':i['family'],'text':i['review_snippet'],'date':None,'source':i['source_url'],'near_miss':i.get('near_miss',False)})
for r in json.load(open('research/reviews-amazon2023-robots.json')):
    d=datetime.datetime.fromtimestamp(r['date']/1000).date().isoformat() if r.get('date') else None
    items.append({'product':r.get('product') or r['asin'],'family':'consumer_robot','text':(r.get('title') or '')+' '+(r.get('text') or ''),'date':d,'source':'Amazon Reviews 2023 (McAuley Lab)','near_miss':bool(re.search(r'\b(almost|nearly)\b',r.get('text') or '',re.I)),'rating':r.get('rating')})
RULES=[
 ('fire_smoke',r'\b(fire|smoke|burn|overheat|melt)','service_provider','quality_control','safety','high'),
 ('stuck',r'\b(stuck|trapped|wedged)','robot','technical_errors','functionality','medium'),
 ('fall_stairs',r'\b(fell|fall|stairs|cliff|drop)','robot','technical_errors','safety','high'),
 ('hit_pet_child',r'\b(hit|ran over|bumped|child|kid|toddler|dog|cat|pet)','robot','social_errors','safety','high'),
 ('escape_boundary',r'\b(escape|boundary|ran away|outside)','robot','technical_errors','functionality','medium'),
 ('broke_stopped',r'\b(broke|broken|stopped working|dead|error|malfunction)','service_provider','quality_control','functionality','high'),
 ('service',r'\b(customer service|support|warranty|refund|repair|replacement)','service_provider','customer_communication','usability','medium'),
 ('expectation',r'\b(expected|disappointed|not as|useless|waste)','users','expectation','pleasurable_experience','low'),
 ('supervision_burden',r'\b(babysit|watch it|supervis|manual|rescue|intervention)','users','unintentional','usability','medium'),
]
for i in items:
    t=i['text'].lower(); i['failure_type']='other'; i['failure_source']='robot'; i['failure_source_sub']='technical_errors'; i['hedonomic_level']='functionality'; i['perf_relevance']='low'; i['hfe_aspects']=[]
    for name,pat,src,sub,hed,perf in RULES:
        if re.search(pat,t):
            i.update(failure_type=name,failure_source=src,failure_source_sub=sub,hedonomic_level=hed,perf_relevance=perf); break
    if i['failure_type']=='stuck': i['hfe_aspects']=['shared_workspace_design','supervision_span_of_control']
    if i['failure_type']=='hit_pet_child': i['hfe_aspects']=['reach_envelope_proxemics','vulnerable_users_children_elderly']
    if i['failure_type']=='fire_smoke': i['hfe_aspects']=['organizational_regulatory']
    if i['failure_type']=='service': i['hfe_aspects']=['organizational_regulatory','trust_reliance_calibration']
    if i['failure_type']=='supervision_burden': i['hfe_aspects']=['vigilance_monitoring','workload']
json.dump(items,open('research/reviews-analyzed.json','w'),ensure_ascii=False)
print(len(items),collections.Counter(i['failure_type'] for i in items))
print(collections.Counter(i['failure_source'] for i in items),collections.Counter(i['hedonomic_level'] for i in items))
# page: patterns + sample cards
pat=collections.Counter((i['failure_type'],i['failure_source']) for i in items)
rows="".join(f'<article class="req"><h3>{html.escape(i["product"][:70])}</h3><p class="req-meta">{html.escape(i["family"])} · {i["date"] or "תאריך לא ידוע"} · {html.escape(i["source"][:60])}</p><p>"{html.escape(i["text"][:280])}"</p><p class="req-meta">כשל: {i["failure_type"]} · מקור (2024): {i["failure_source"]}/{i["failure_source_sub"]} · צורך: {i["hedonomic_level"]} · PeRF: {i["perf_relevance"]}{" · HFE: "+", ".join(i["hfe_aspects"]) if i["hfe_aspects"] else ""}</p></article>' for i in items if i['failure_type']!='other')
summary=" · ".join(f"{k[0]}: {v}" for k,v in pat.most_common(9))
page=f'''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>מאזין ביקורות — אטלס כשלי רובוטים</title><link rel="stylesheet" href="assets/styles.css"></head><body>
<nav class="topnav"><a class="brand" href="index.html">אטלס כשלי רובוטים</a><div class="nav-links"><a href="index.html#grid">אירועים</a><a href="listener.html">מאזין ביקורות</a><a href="requirements.html">דרישות</a><a href="gaps.html">פערים</a><a href="docs.html">תיעוד</a></div></nav>
<main class="doc"><h1>מאזין ביקורות — כמעט־תקלות ותקלות קלות</h1>
<p class="subtitle">{len(items)} ביקורות מנותחות במסגרת המאגר: סוג רובוט, תאריך, מקור, סוג כשל, מקור כשל לפי טקסונומיית 2024, צורך שנפגע, PeRF והיבטי הנדסת אנוש. מקורות: גל חיפוש חי + Amazon Reviews 2023 (McAuley Lab, עד ספט׳ 2023). דפוסים: {summary}</p>
{rows}</main>
<nav class="bottomnav appbar"><a href="index.html#top"><span>בית</span></a><a href="index.html#grid"><span>אירועים</span></a><a href="index.html#controls" class="appbar-main"><span>סינון</span></a><a href="listener.html" class="active"><span>מאזין</span></a><a href="docs.html"><span>תיעוד</span></a></nav>
</body></html>'''
open('listener.html','w').write(page)
