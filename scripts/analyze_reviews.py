import json,re,collections,datetime,html
items=[]
for f in ['research/reviews-wave1-a.json','research/reviews-wave1-b.json']:
    for i in json.load(open(f)):
        items.append({'product':i['product'],'family':i['family'],'text':i['review_snippet'],'date':None,'source':i['source_url'],'near_miss':i.get('near_miss',False)})
for _f in ['research/reviews-amazon2023-robots.json','research/reviews-amazon2023-Home_and_Kitchen.json','research/reviews-amazon2023-Patio_Lawn_and_Garden.json']:
 for r in json.load(open(_f)):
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
