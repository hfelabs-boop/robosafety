import json,html,collections,re,datetime
items=json.load(open('research/reviews-analyzed.json'))
# add weekly items
for i in json.load(open('research/reviews-2026-12-30.json')):
    items.append({'product':i['product'],'family':i['family'],'text':i['review_snippet'],'date':'2026-12-30','source':i['source_url'],'near_miss':i.get('near_miss',False),'failure_type':i.get('failure_type','other'),'failure_source':'robot','failure_source_sub':'technical_errors','hedonomic_level':'safety' if i.get('near_miss') else 'functionality','perf_relevance':'high' if i.get('near_miss') else 'medium','hfe_aspects':[]})
FT={'fire_smoke':'אש/עשן/התחממות','stuck':'היתקעות','fall_stairs':'נפילה/מדרגות','hit_pet_child':'פגיעה/ילד/חיית מחמד','escape_boundary':'בריחה מגבול','broke_stopped':'שבירה/הפסקת עבודה','service':'שירות לקוחות','expectation':'כשלי ציפיות','supervision_burden':'עומס פיקוח','other':'אחר'}
SRC={'robot':'הרובוט','users':'המשתמשים','service_provider':'ספק השירות'}
HED={'safety':'בטיחות','functionality':'תפקוד','usability':'שמישות','pleasurable_experience':'חוויה נעימה'}
by=collections.Counter(i['failure_type'] for i in items)
src=collections.Counter(i['failure_source'] for i in items)
near=sum(1 for i in items if i.get('near_miss'))
def bar(label,n,total):
    return f'<div class="bar-row"><span>{label}</span><div class="bar"><i style="width:{max(2,round(100*n/total))}%"></i></div><b>{n}</b></div>'
charts='<div class="charts"><section><h3>לפי סוג כשל</h3>'+''.join(bar(FT.get(k,k),v,len(items)) for k,v in by.most_common())+'</section>'
charts+='<section><h3>לפי מקור כשל (2024)</h3>'+''.join(bar(SRC.get(k,k),v,len(items)) for k,v in src.most_common())+'</section></div>'
sections=''
for ft,n in by.most_common():
    if ft=='other': continue
    group=[i for i in items if i['failure_type']==ft][:12]
    cards=''.join(f'''<article class="req review-card" data-ft="{i['failure_type']}" data-src="{i['failure_source']}" data-hed="{i['hedonomic_level']}" data-perf="{i['perf_relevance']}" data-family="{html.escape(i['family'])}" data-near="{1 if i.get('near_miss') else 0}"><h3>{html.escape(i['product'][:70])}{' · כמעט־תקלה' if i.get('near_miss') else ''}</h3>
<p class="req-meta">{html.escape(i['family'])} · {i.get('date') or 'תאריך לא ידוע'} · מקור: {SRC.get(i['failure_source'],i['failure_source'])}/{i['failure_source_sub']} · צורך: {HED.get(i['hedonomic_level'],i['hedonomic_level'])} · PeRF: {i['perf_relevance']}</p>
<p>"{html.escape(i['text'][:260])}"</p><p class="req-meta">מקור: {('<a href="'+html.escape(i['source'])+'" target="_blank" rel="noopener">ציטוט מקור</a>') if str(i['source']).startswith('http') else html.escape(i['source'])}</p></article>''' for i in group)
    sections+=f'<h2>{FT.get(ft,ft)} ({n})</h2>{cards}'
page=f'''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>מאזין ביקורות — אטלס כשלי רובוטים</title><link rel="stylesheet" href="assets/styles.css"></head><body>
<nav class="topnav"><a class="brand" href="index.html">אטלס כשלי רובוטים</a><div class="nav-links"><a href="index.html#grid">אירועים</a><a href="listener.html">מאזין ביקורות</a><a href="requirements.html">דרישות</a><a href="gaps.html">פערים</a><a href="docs.html">תיעוד</a></div></nav>
<main class="doc"><h1>מאזין ביקורות</h1>
<p class="subtitle">כמעט־תקלות ותקלות קלות מביקורות צרכנים, מנותחות במסגרת המאגר: סוג רובוט, תאריך, מקור, סוג כשל, מקור כשל (2024), צורך שנפגע, PeRF והנדסת אנוש.</p>
<div class="stats"><div><b>{len(items)}</b><span>ביקורות מנותחות</span></div><div><b>{near}</b><span>כמעט־תקלות</span></div><div><b>{src.get('service_provider',0)}</b><span>ספק שירות</span></div><div><b>{by.get('fire_smoke',0)}</b><span>אש/עשן</span></div></div>
{charts}
<p class="muted">מקורות: גל חיפוש חי שבועי + Amazon Reviews 2023 (McAuley Lab, עד ספט׳ 2023). מדגם דפוסים מוטה־שלילית, לא שיעור תקלות. מוצגות עד 12 דוגמאות לכל סוג כשל; הנתונים המלאים ב־research/reviews-analyzed.json.</p>
<h2>קטגוריות טקסונומיה</h2>
<p><strong>2018 (הוניג–אורון־גלעד):</strong> כשלים טכניים מול כשלי אינטראקציה. <strong>2024:</strong> מקורות כשל — ספק שירות / משתמשים / רובוט. כל ביקורת מסווגת בשני הצירים, עם צורך שנפגע (פירמידה הדונומית) ו־PeRF.</p>
<div class="controls"><input id="rq" type="search" placeholder="חיפוש בביקורות…">
<div class="filter-grid">
<label>סוג כשל<select id="rf-ft"><option value="">הכול</option></select></label>
<label>מקור כשל (2024)<select id="rf-src"><option value="">הכול</option><option value="robot">הרובוט</option><option value="users">המשתמשים</option><option value="service_provider">ספק השירות</option></select></label>
<label>צורך שנפגע<select id="rf-hed"><option value="">הכול</option><option value="safety">בטיחות</option><option value="functionality">תפקוד</option><option value="usability">שמישות</option><option value="pleasurable_experience">חוויה נעימה</option></select></label>
<label>PeRF<select id="rf-perf"><option value="">הכול</option><option value="high">גבוהה</option><option value="medium">בינונית</option><option value="low">נמוכה</option></select></label>
<label>כמעט־תקלה<select id="rf-near"><option value="">הכול</option><option value="1">רק כמעט־תקלות</option></select></label>
</div><p class="req-meta" id="rcount"></p></div>
<script>
const FT={{fire_smoke:"אש/עשן",stuck:"היתקעות",fall_stairs:"נפילה/מדרגות",hit_pet_child:"פגיעה/ילד/חיה",escape_boundary:"בריחה מגבול",broke_stopped:"שבירה",service:"שירות לקוחות",expectation:"ציפיות",supervision_burden:"עומס פיקוח",other:"אחר"}};
const cards=[...document.querySelectorAll(".review-card")];
const ftSel=document.querySelector("#rf-ft");
[...new Set(cards.map(c=>c.dataset.ft))].forEach(v=>{{const o=document.createElement("option");o.value=v;o.textContent=FT[v]||v;ftSel.append(o);}});
function applyR(){{const q=document.querySelector("#rq").value.toLowerCase();let n=0;
cards.forEach(c=>{{const ok=(!ftSel.value||c.dataset.ft===ftSel.value)&&(!document.querySelector("#rf-src").value||c.dataset.src===document.querySelector("#rf-src").value)&&(!document.querySelector("#rf-hed").value||c.dataset.hed===document.querySelector("#rf-hed").value)&&(!document.querySelector("#rf-perf").value||c.dataset.perf===document.querySelector("#rf-perf").value)&&(!document.querySelector("#rf-near").value||c.dataset.near==="1")&&(!q||c.textContent.toLowerCase().includes(q));c.style.display=ok?"":"none";if(ok)n++;}});
document.querySelector("#rcount").textContent=n+" ביקורות מוצגות";}}
document.querySelectorAll(".controls input,.controls select").forEach(el=>el.addEventListener("input",applyR));applyR();
</script>
{sections}
</main>
<nav class="bottomnav appbar"><a href="index.html#top"><span>בית</span></a><a href="index.html#grid"><span>אירועים</span></a><a href="index.html#controls" class="appbar-main"><span>סינון</span></a><a href="listener.html" class="active"><span>מאזין</span></a><a href="docs.html"><span>תיעוד</span></a></nav>
</body></html>'''
open('listener.html','w').write(page)
print(len(items),near)
