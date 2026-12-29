import json,html,collections
gaps=[]
for f in ['research/crossref-catalogues.json','research/crossref-regulators.json','research/crossref-sector.json']:
    for db in json.load(open(f)):
        for g in db.get('in_db_not_in_atlas') or []:
            note=(g.get('scope_note') or '')
            if 'מחוץ לסקופ' in note or note.startswith('out-of-scope'): continue
            g=dict(g); g['database']=db['database']; gaps.append(g)
# dedupe by title
seen=set(); uniq=[]
for g in gaps:
    k=g['title'].lower()[:70]
    if k in seen: continue
    seen.add(k); uniq.append(g)
rank={'fatal':0,'fatality':0,'serious injury':1,'physical injury':2,'minor injury':3}
uniq.sort(key=lambda g:(rank.get(str(g.get('severity','')).lower(),4),str(g.get('date') or '9999')))
rows="".join(f'''<article class="req"><h3>{html.escape(g['title'])}</h3>
<p class="req-meta">{html.escape(str(g.get('date') or 'תאריך לא ידוע'))} · {html.escape(str(g.get('country') or ''))} · חומרה: {html.escape(str(g.get('severity') or 'לא ידוע'))} · מקור: {html.escape(g['database'][:60])}</p>
<p><a href="{html.escape(str(g.get('url') or '#'))}" target="_blank" rel="noopener">רשומה במאגר המקור</a></p></article>''' for g in uniq)
page=f'''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>אירועים מתועדים ללא סרטון — אטלס בטיחות רובוטים</title><link rel="stylesheet" href="assets/styles.css"></head><body>
<nav class="topnav"><a class="brand" href="index.html">אטלס בטיחות רובוטים</a>
<div class="nav-links"><a href="index.html#grid">אירועים</a><a href="documented.html">מתועד בלי סרטון</a><a href="requirements.html">דרישות</a><a href="gaps.html">פערים</a><a href="docs.html">תיעוד</a></div></nav>
<main class="doc"><h1>אירועים מתועדים ללא סרטון</h1>
<p class="subtitle">{len(uniq)} אירועים בתוך סקופ המאגר שנמצאו בהצלבה מול קטלוגים ומאגרים רשמיים (Robo Incidents, Failure-First, NIOSH FACE, FDA MAUDE, CPSC, FAA/NTSB) אך אין להם סרטון ציבורי ידוע — לכן אינם באטלס הווידאו. ממוין לפי חומרה. זו שכבת ההשלמה: התאונות הקטלניות המתועדות לרוב אינן מצולמות.</p>
{rows}
<p class="muted">הרשומות כפי שדווחו במאגרי המקור; לא אומתו עצמאית באטלס. אם נמצא סרטון לאירוע, הוא יעבור לאטלס הראשי.</p>
</main>
<nav class="bottomnav appbar"><a href="index.html#top"><span>בית</span></a><a href="index.html#grid"><span>אירועים</span></a><a href="index.html#controls" class="appbar-main"><span>סינון</span></a><a href="documented.html" class="active"><span>מתועד</span></a><a href="docs.html"><span>תיעוד</span></a></nav>
</body></html>'''
open('documented.html','w').write(page)
print('documented',len(uniq),collections.Counter(str(g.get('severity')).lower() for g in uniq).most_common(5))
