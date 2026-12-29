import json,collections,html
ev=json.load(open('data/incidents.json'))['incidents']
REQ=[
 ("REQ-PER","זיהוי אדם אמין בכל תנאי הסביבה","perception_failure","הרובוט יזהה אדם בכל תנאי תאורה, הסתרה, תנוחה (כולל כריעה/שכיבה) וגובה, וייעצר או יאט לפני מגע. זיהוי שנכשל על אדם כורע או ילד נמוך אינו קביל.","בדיקת זיהוי עם בובות במגוון תנוחות/גבהים/תאורה; מדידת מרחק עצירה."),
 ("REQ-NAV","ניווט בטוח במרחב משותף","navigation_failure","הרובוט לא ייכנס לאזורי סכנה (כביש, מסילת רכבת, מדרגות, מעבר חצייה באדום) ויישאר בנתיבו גם בכשל מיקום.","תרחישי קצה: מעבר חצייה, שפת מדרכה, דלתות; בדיקת התאוששות מאובדן מיקום."),
 ("REQ-BAL","יציבות ונפילה בטוחה","balance_fall","רובוט דו־רגלי/גבוה ייפול באופן מבוקר הרחק מאנשים, עם חיווי חיצוני של מצב בטוח, ולא ייפול על קהל בהדגמה.","מבחן דחיפה/הפרעה ליד בובות; מרחק בטיחות מהקהל בהדגמות."),
 ("REQ-SUP","פיקוח אנושי אפקטיבי וגבולותיו","supervision_failure","לכל רובוט במרחב ציבורי יהיה מפקח מזוהה, יחס פיקוח מוגדר, ויכולת עצירה מרחוק תוך שניות; 'פיקוח' שאינו עוצר בפועל אינו פיקוח.","תרגיל עצירה מרחוק בזמן אמת; תיעוד יחס מפקח־רובוטים."),
 ("REQ-CROWD","התנהגות ליד קהל ומשתמשים פגיעים","crowd_proximity_failure","מרחק מינימלי מהולכי רגל, ילדים ומשתמשי כיסא גלגלים; הרובוט לא יחסום מדרכה/מעבר ולא ייצור מגע חוזר.","מבחן מעבר צר עם כיסא גלגלים וילד; מדידת זמן חסימה."),
 ("REQ-MOT","אין תנועה לא צפויה","unexpected_motion","כל תנועה תהיה צפויה, מוגבלת במהירות/כוח ליד אדם, ועם חיווי כוונה לפני תחילתה.","מדידת כוח/מהירות במגע; בדיקת חיווי כוונה."),
 ("REQ-GUARD","גידור, אינטרלוק וזיהוי נוכחות בתא","safeguarding_failure","כניסה לתא פעיל תעצור את הרובוט; הפעלה מחדש תדרוש אישור שהתא ריק — לא רק לחיצת כפתור של עמית.","מבחן כניסה בזמן פעולה; סימולציית הפעלה מחדש על ידי עמית."),
 ("REQ-MECH","אמינות מכנית ובטיחות בכשל","mechanical_failure","כשל מכני (שבר, שחרור עומס, קריסת זרוע) לא ייצור סכנת פגיעה; עומס לא ייפול על אדם.","בדיקת כשל יחיד; אזור נפילת עומס מסומן וריק."),
 ("REQ-STOP","עצירה מובטחת ועצירת חירום נגישה","failure_to_stop","הרובוט ייעצר בפקודה, במגע ובאיבוד תקשורת; עצירת חירום תהיה נגישה, מוכרת לצוות, ולא רק באפליקציה.","מבחן עצירה מכל ערוץ; תרגיל צוות ללא הכנה."),
 ("REQ-COMM","תקשורת, איבוד קישור ומצב בטוח","communication_failure","באיבוד קישור הרובוט יעבור למצב בטוח מוגדר שאינו חוסם מעבר ואינו ממשיך משימה עיוורת.","ניתוק קישור באמצע משימה; בדיקת מצב בטוח."),
 ("REQ-ENTRY","מניעת כניסת אדם לאזור מסוכן","human_entry_hazard_zone","המערכת תניח שאדם ייכנס לאזור המסוכן (גם בניגוד לנהלים) ותגן עליו טכנית, לא רק בשילוט.","הערכת סיכון עם תרחיש כניסה מכוונת/בטעות."),
 ("REQ-SW","בקרת תוכנה, עדכונים ורגרסיה","software_control_failure","עדכון תוכנה לא ישנה התנהגות בטיחותית בלי בדיקת רגרסיה; גרסה בעייתית ניתנת לחזרה מיידית.","בדיקות רגרסיה בטיחותיות לפני שחרור; תוכנית rollback."),
 ("REQ-OBJ","טיפול בחפצים ואחיזה בטוחה","object_handling_failure","הרובוט לא יבלבל אדם עם חפץ, לא יפיל עומס ולא יאחז באדם; אחיזה תשוחרר בבטחה בכשל.","מבחן הבחנה אדם/חפץ; שחרור עומס בכשל חשמל."),
 ("REQ-PWR","חשמל, סוללה ואש","power_battery_failure","סוללה/טעינה לא תיצור אש; כיבוי/בידוד יהיו נגישים, ומצב סוללה נמוכה לא ייצור חסימה מסוכנת.","בדיקת טעינה, התחממות ובידוד; נוהל אש."),
 ("REQ-LOTO","Lockout/Tagout ובידוד אנרגיה","lockout_tagout_failure","תחזוקה רק בבידוד אנרגיה מלא עם נעילה אישית; עצירת חיישן אינה בידוד אנרגיה.","ביקורת LOTO; מבחן הפעלה מחדש בזמן תחזוקה."),
 ("REQ-MODE","שקיפות מצב בקרה ואוטונומיה","mental_model","מצב הבקרה (אוטונומי/מפוקח/טלופרציה/מתוסרט) יגולה למשתמשים ולציבור; אין להציג טלופרציה כאוטונומיה.","גילוי בהדגמות ובשיווק; חיווי מצב חיצוני."),
 ("REQ-TRAIN","הכשרה, נהלים ותרבות בטיחות","procedure_training","מפעילים ועובדי קבלן יוכשרו לפני עבודה ליד רובוט; לחץ ייצור לא יעקוף גידור או נוהל.","תיעוד הכשרה; ביקורת עקיפות גידור."),
]
def sel(key):
    if key=="mental_model": return [e for e in ev if any(a['aspect']=='mental_model_mode_confusion' for a in e.get('hfe_aspects',[]))]
    if key=="procedure_training": return [e for e in ev if any(a['aspect']=='procedure_training' for a in e.get('hfe_aspects',[]))]
    return [e for e in ev if key in e['failure_modes']]
rows=[]
for rid,title,key,stmt,verif in REQ:
    es=sel(key); sev=collections.Counter(e['severity'] for e in es)
    real=sum(1 for e in es if e['authenticity'].startswith('real_'))
    ex=sorted(es,key=lambda e:{'fatal':0,'serious_injury':1,'minor_injury':2}.get(e['severity'],3))[:3]
    rows.append((len(es),rid,title,stmt,verif,real,sev,ex))
rows.sort(reverse=True)
cards=""
for n,rid,title,stmt,verif,real,sev,ex in rows:
    exlinks=" · ".join(f'<a href="index.html#grid" title="{html.escape(e["title_he"])}">{html.escape(e["title_he"][:48])}</a>' for e in ex)
    cards+=f'''<article class="req"><h3>{rid} — {title}</h3>
<p class="req-meta"><strong>{n} אירועים</strong> במאגר ({real} צילום אמיתי) · קטלני {sev.get('fatal',0)} · פציעה קשה {sev.get('serious_injury',0)} · פציעה קלה {sev.get('minor_injury',0)}</p>
<p><strong>דרישה:</strong> {stmt}</p><p><strong>אימות:</strong> {verif}</p>
<p class="muted">דוגמאות: {exlinks}</p></article>'''
page=f'''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>דרישות בטיחות — אטלס סרטוני בטיחות רובוטים</title><link rel="stylesheet" href="assets/styles.css"></head><body>
<nav class="topnav"><a class="brand" href="index.html">אטלס בטיחות רובוטים</a>
<div class="nav-links"><a href="index.html#grid">אירועים</a><a href="requirements.html">דרישות</a><a href="docs.html">תיעוד</a></div></nav>
<main class="doc"><h1>דרישות בטיחות נגזרות מהמאגר</h1>
<p class="subtitle">סיכום מקוטלג וממוין של דרישות בטיחות לאחר ניתוח כלל {len(ev)} האירועים במאגר, ממוין לפי כמות הראיות. הדרישות הן סינתזה של המאגר — לא תקן ולא רגולציה; הן נועדו לתכנון, להערכת סיכון ולכתיבת מפרט, ויש לאמת מול התקנים הרלוונטיים (ISO 10218, ISO/TS 15066, ISO 13482, ANSI/A3 R15.06/R15.08, OSHA 1910.147).</p>
{cards}
<p class="muted">הערה: ספירת אירועים אינה שיעור תאונות. דרישה עם מעט אירועים אך חומרה קטלנית (למשל LOTO) עשויה להיות קריטית יותר מדרישה נפוצה וקלה.</p>
</main>
<nav class="bottomnav appbar"><a href="index.html#top"><span>בית</span></a><a href="index.html#grid"><span>אירועים</span></a><a href="index.html#controls" class="appbar-main"><span>סינון</span></a><a href="requirements.html" class="active"><span>דרישות</span></a><a href="docs.html"><span>תיעוד</span></a></nav>
</body></html>'''
open('requirements.html','w').write(page)
print('requirements',len(rows))
