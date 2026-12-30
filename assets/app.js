const LABELS = {
  robot_type: {amr_agv:"AMR / AGV מחסן",industrial_arm:"זרוע תעשייתית",cobot:"קובוט",humanoid:"הומנואיד",quadruped:"ארבע־רגלי",delivery_robot:"רובוט משלוחים",service_robot:"רובוט שירות",security_robot:"רובוט אבטחה",military_robot:"רובוט צבאי/ביטחוני",surgical_robot:"רובוט כירורגי",agricultural_robot:"רובוט חקלאי",consumer_robot:"רובוט ביתי",drone:"רחפן",other_robot:"רובוט אחר"},
  failure_modes: {perception_failure:"כשל תפיסה/זיהוי",navigation_failure:"כשל ניווט",localization_failure:"כשל מיקום",motion_planning_failure:"כשל תכנון תנועה",balance_fall:"אובדן שיווי משקל/נפילה",unexpected_motion:"תנועה לא צפויה",failure_to_stop:"אי־עצירה",emergency_stop_failure:"כשל עצירת חירום",safeguarding_failure:"כשל גידור/הגנה",lockout_tagout_failure:"כשל LOTO",human_entry_hazard_zone:"כניסת אדם לאזור מסוכן",communication_failure:"כשל תקשורת",power_battery_failure:"כשל חשמל/סוללה",mechanical_failure:"כשל מכני",software_control_failure:"כשל תוכנה/בקרה",supervision_failure:"כשל פיקוח אנושי",crowd_proximity_failure:"קרבה מסוכנת לקהל",object_handling_failure:"כשל טיפול בחפץ/מטען",other:"כשל אחר"},
  authenticity: {real_verified:"צילום אמיתי מאומת",real_unverified:"צילום אמיתי לא־מאומת",demo_staged:"הדגמה/מבוים",reenactment_cgi:"שחזור CGI",simulation_ai:"סימולציה/AI",compilation_mixed:"לקט מעורב"},
  severity: {fatal:"מוות",serious_injury:"פציעה קשה",minor_injury:"פציעה קלה",property_damage:"נזק לרכוש",near_miss:"כמעט־תאונה",disruption:"שיבוש",no_harm:"ללא פגיעה",unknown:"חומרה לא ידועה"},
  verification: {confirmed:"מאומת",reported:"מדווח",unverified:"לא מאומת",disputed:"שנוי במחלוקת"},
  environment: {warehouse:"מחסן",factory:"מפעל",public_space:"מרחב ציבורי",restaurant:"מסעדה",hospital:"בית חולים",home:"בית",stage_demo:"במה/הדגמה",street:"רחוב",other:"אחר",unknown:"לא ידוע"}
};
const HFE_LABELS={situation_awareness:"מודעות מצב",mental_model_mode_confusion:"מודל מנטלי / בלבול מצבים",trust_reliance_calibration:"כיול אמון והסתמכות",vigilance_monitoring:"ערנות וניטור",workload:"עומס עבודה",visibility_occlusion:"נראות והסתרה",anthropometry_posture:"אנתרופומטריה ותנוחה",reach_envelope_proxemics:"מעטפת הגעה ופרוקסמיקה",intent_signaling_communication:"איתות כוונות ותקשורת",feedback_alarms:"משוב והתראות",affordance_signifier:"אפורדנס ומסמנים",procedure_training:"נהלים והכשרה",lockout_tagout_maintenance:"LOTO ותחזוקה",supervision_span_of_control:"פיקוח וטווח שליטה",human_error_slip_lapse_mistake:"טעות אנוש",normalization_of_deviance_safety_culture:"נורמליזציה של סטייה / תרבות בטיחות",production_pressure:"לחץ ייצור",guarding_interlock_design:"גידור ואינטרלוקים",emergency_stop_accessibility:"נגישות עצירת חירום",speed_force_limits:"גבולות מהירות וכוח",shared_workspace_design:"תכנון מרחב משותף",vulnerable_users_children_elderly:"משתמשים פגיעים",accessibility_disability:"נגישות ומוגבלות",organizational_regulatory:"ארגוני ורגולטורי"};
const AUTONOMY_LABELS={autonomous:"אוטונומי",supervised_autonomy:"אוטונומיה מפוקחת",teleoperated:"טלופרציה",preprogrammed:"מתוכנת מראש",scripted_demo:"הדגמה מתוסרטת",unknown:"מצב בקרה לא ידוע"};
const HOG_LABELS={technical_hardware:"טכני · חומרה",technical_software_design:"טכני · תוכנה/תכנון",technical_software_communication:"טכני · תוכנה/תקשורת",technical_software_processing:"טכני · תוכנה/עיבוד",interaction_environment:"אינטראקציה · סביבה/סוכנים",interaction_social_norm:"אינטראקציה · נורמה חברתית",interaction_human_error:"אינטראקציה · טעות אנוש"};
const SOURCE_LABELS={robot:"הרובוט",users:"המשתמשים",service_provider:"ספק השירות"};
const HEDONOMIC_LABELS={safety:"בטיחות",functionality:"תפקוד",usability:"שמישות",pleasurable_experience:"חוויה נעימה"};
const PERF_LABELS={high:"גבוהה — פוגע באדם/רכוש",medium:"בינונית — כמעט/שיבוש",low:"נמוכה"};
const INV_LABELS={official_report:"דוח חקירה רשמי",regulator_action:"פעולת רגולטור",court:"הליך משפטי",company_statement:"הצהרת חברה",media_only:"תקשורת בלבד",none_found:"לא נמצא תחקיר"};
const SEV_RANK={fatal:7,serious_injury:6,minor_injury:5,property_damage:4,near_miss:3,disruption:2,no_harm:1,unknown:0};
let DATA=[], META={};

// inline SVG icon set (stroke, currentColor)
const P={
 humanoid:'<circle cx="12" cy="5" r="2.4"/><path d="M12 8v6M7 10l5-1 5 1M9 21l3-7 3 7"/>',
 industrial_arm:'<path d="M4 21h7M7 21v-6l6-5 4 3M17 13l3-3M14 7a2 2 0 1 0 .01 0"/>',
 cobot:'<circle cx="8" cy="6" r="2.2"/><path d="M8 9v5M4 21l4-7 3 4M14 21l-3-4 5-6 3 2"/>',
 amr_agv:'<rect x="3" y="10" width="18" height="7" rx="2"/><circle cx="7.5" cy="19" r="1.8"/><circle cx="16.5" cy="19" r="1.8"/><path d="M7 10V6h7l3 4"/>',
 delivery_robot:'<rect x="4" y="8" width="16" height="9" rx="3"/><path d="M12 8V4M9 4h6"/><circle cx="8" cy="19.5" r="1.6"/><circle cx="16" cy="19.5" r="1.6"/><circle cx="9.5" cy="12.5" r=".6" fill="currentColor"/><circle cx="14.5" cy="12.5" r=".6" fill="currentColor"/>',
 service_robot:'<path d="M4 17a8 8 0 0 1 16 0Z"/><path d="M2 20h20M12 9V5M10 5h4"/>',
 security_robot:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6Z"/><circle cx="12" cy="11" r="2.6"/>',
 military_robot:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
 quadruped:'<rect x="4" y="8" width="13" height="6" rx="3"/><path d="M17 10l4-3M7 14l-1 6M11 14v6M15 14l2 6"/>',
 drone:'<circle cx="5" cy="5" r="2.4"/><circle cx="19" cy="5" r="2.4"/><circle cx="5" cy="19" r="2.4"/><circle cx="19" cy="19" r="2.4"/><rect x="9" y="9" width="6" height="6" rx="1.5"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/>',
 surgical_robot:'<path d="M12 3v18M6 8h12M8 21h8"/><circle cx="12" cy="8" r="2"/>',
 agricultural_robot:'<path d="M12 21V11M12 11C12 7 9 4 5 4c0 4 3 7 7 7ZM12 13c0-4 3-7 7-7 0 4-3 7-7 7Z"/>',
 consumer_robot:'<circle cx="12" cy="13" r="7"/><path d="M12 6V3M9 3h6"/><circle cx="9.5" cy="12" r=".7" fill="currentColor"/><circle cx="14.5" cy="12" r=".7" fill="currentColor"/><path d="M9 16h6"/>',
 other_robot:'<rect x="5" y="8" width="14" height="10" rx="2"/><path d="M12 8V4M9 4h6"/><circle cx="9.5" cy="13" r=".7" fill="currentColor"/><circle cx="14.5" cy="13" r=".7" fill="currentColor"/>',
 fatal:'<path d="M12 3 2.5 20h19Z"/><path d="M12 10v5M12 17.8v.2"/>',
 harm:'<path d="M12 21C6 16.5 3 13.2 3 9.3A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 3.3c0 3.9-3 7.2-9 11.7Z"/>',
 real:'<circle cx="12" cy="12" r="3.2"/><path d="M3 12c2.5-4.5 5.5-6.5 9-6.5S18.5 7.5 21 12c-2.5 4.5-5.5 6.5-9 6.5S5.5 16.5 3 12Z"/>',
 demo:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M7 5v14M17 5v14"/>',
 autonomy:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/>',
 filter:'<path d="M4 5h16M7 12h10M10 19h4"/>',
 home:'<path d="m4 11 8-7 8 7M6 9.5V20h12V9.5"/>',
 grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
 up:'<path d="M12 19V5M6 11l6-6 6 6"/>',
 check:'<path d="m5 13 4 4L19 7"/>',
 warn:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.8v.2"/>',
 play:'<path d="M8 5v14l11-7Z" fill="currentColor" stroke="none"/>'
};
function icon(name,cls="ic"){return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]||P.other_robot}</svg>`;}
const SEV_ICON={fatal:"fatal",serious_injury:"warn",minor_injury:"warn",property_damage:"warn",near_miss:"warn",disruption:"warn",no_harm:"check",unknown:"warn"};
const AUTH_ICON={real_verified:"real",real_unverified:"real",demo_staged:"demo",reenactment_cgi:"demo",simulation_ai:"demo",compilation_mixed:"demo"};

const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const label=(group,v)=>LABELS[group]?.[v]||v||"—";

function ytId(url){const m=String(url).match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);return m?m[1]:null;}
const COVER_HUES={humanoid:210,industrial_arm:28,cobot:36,amr_agv:160,delivery_robot:190,service_robot:265,security_robot:220,military_robot:0,quadruped:95,drone:200,surgical_robot:330,agricultural_robot:110,consumer_robot:280,other_robot:230};
function thumb(e){
  for(const s of e.sources||[]){const id=ytId(s.url);if(id)return `<img loading="lazy" alt="תמונה מייצגת: ${esc(e.title_he)}" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${id}/mqdefault.jpg'">`;}
  const hue=COVER_HUES[e.robot_type]??230;
  const fail=label("failure_modes",(e.failure_modes||[])[0]);
  return `<div class="cover" style="background:radial-gradient(420px 220px at 80% 0%,hsla(${hue},75%,55%,.45),transparent 65%),linear-gradient(135deg,hsl(${hue},45%,20%),hsl(${(hue+40)%360},50%,12%))" role="img" aria-label="תמונה מייצגת: ${esc(label("robot_type",e.robot_type))}">
    <span class="cover-icon">${icon(e.robot_type,"cover-svg")}</span>
    <span class="cover-label">${esc(label("robot_type",e.robot_type))}</button>
    <span class="cover-fail">${esc(fail)}</span>
  </div>`;
}
function platforms(e){return [...new Set((e.sources||[]).map(s=>s.platform))];}

function fillSelect(id,group,values){
  const el=$(id);el.innerHTML=`<option value="">הכול</option>`+values.map(v=>`<option value="${esc(v)}">${esc(label(group,v))}</option>`).join("");
}
function counts(key,fn){const m=new Map();for(const e of DATA){for(const v of fn(e)){if(v)m.set(v,(m.get(v)||0)+1);}}return [...m.entries()].sort((a,b)=>b[1]-a[1]);}

function renderStats(){
  const videos=DATA.reduce((n,e)=>n+(e.sources?.length||0),0);
  const real=DATA.filter(e=>e.authenticity.startsWith("real_")).length;
  const harm=DATA.filter(e=>e.authenticity.startsWith("real_")&&["fatal","serious_injury","minor_injury"].includes(e.severity)).length;
  const stats=[[DATA.length,"אירועים מובחנים"],[videos,"סרטוני מקור"],[real,"צילום אמיתי"],[harm,"צילום אמיתי עם פגיעה"],[DATA.filter(e=>e.hfe_aspects?.length).length,"אירועים עם מיפוי HFE"]];
  $("#stats").innerHTML=stats.map(([n,t])=>`<div class="stat"><b>${n}</b><span>${t}</span></div>`).join("");
  if(META.generated_at)$("#generated").textContent=`עודכן לאחרונה: ${META.generated_at.slice(0,10)} · גרסת נתונים ${META.version||""}`;
}
function renderCharts(){
  const defs=[["סוג רובוט","robot_type",e=>[e.robot_type]],["אותנטיות","authenticity",e=>[e.authenticity]],["חומרה","severity",e=>[e.severity]],["סוג כשל (מובילים)","failure_modes",e=>e.failure_modes||[]]];
  $("#charts").innerHTML=defs.map(([title,group,fn])=>{
    const rows=counts(group,fn).slice(0,7);const max=rows[0]?.[1]||1;
    return `<div class="chart"><h3>${title}</h3>${rows.map(([v,n])=>`<button type="button" class="bar-row bar-btn" data-chart-group="${group}" data-value="${esc(v)}" title="סנן לפי ${esc(label(group,v))}"><span>${esc(label(group,v))}</span><div class="bar"><i style="width:${Math.round(n/max*100)}%"></i></div><span>${n}</span></button>`).join("")}</div>`;
  }).join("");
}

const SYN={"ילד":["ילד","פעוט","child","kid","toddler"],"פעוט":["פעוט","ילד","toddler"],"אש":["אש","שריפה","fire","burn"],"שריפה":["שריפה","אש","fire"],"נפל":["נפל","נפילה","קרס","fall","collapse"],"נפילה":["נפילה","נפל","fall"],"התנגש":["התנגש","פגע","collision","hit","crash"],"פגע":["פגע","התנגש","hit"],"מת":["מת","נהרג","קטלני","fatal","death","killed"],"נהרג":["נהרג","מת","קטלני","fatal"],"מחסן":["מחסן","warehouse"],"מפעל":["מפעל","factory","industrial"],"זרוע":["זרוע","arm"],"כלב":["כלב","quadruped","dog"],"משלוח":["משלוח","delivery"],"אבטחה":["אבטחה","security","patrol"],"צבא":["צבא","military","צבאי"],"רחפן":["רחפן","drone","uav"],"סוללה":["סוללה","battery"],"עצירה":["עצירה","stop"],"כיסא":["כיסא גלגלים","wheelchair"],"גלגלים":["כיסא גלגלים","wheelchair"]};
function expandQ(q){const terms=q.toLowerCase().split(/\s+/).filter(Boolean);return terms.map(t=>SYN[t]||[t]);}
function filtered(){
  const q=$("#q").value.trim().toLowerCase();
  const f={robot:$("#f-robot").value,failure:$("#f-failure").value,auth:$("#f-auth").value,sev:$("#f-severity").value,ver:$("#f-verification").value,plat:$("#f-platform").value,hfe:$("#f-hfe").value,aut:$("#f-autonomy").value,hog:$("#f-hog").value,src:$("#f-source").value,hed:$("#f-hedonomic").value,perf:$("#f-perf").value};
  let out=DATA.filter(e=>{
    if(f.robot&&e.robot_type!==f.robot)return false;
    if(f.failure&&!(e.failure_modes||[]).includes(f.failure))return false;
    if(f.auth==="real_all"&&!e.authenticity.startsWith("real_"))return false;
    if(f.auth&&f.auth!=="real_all"&&e.authenticity!==f.auth)return false;
    if(f.sev&&e.severity!==f.sev)return false;
    if(f.ver&&e.verification!==f.ver)return false;
    if(f.plat&&!platforms(e).includes(f.plat))return false;
    if(f.hfe&&!(e.hfe_aspects||[]).some(a=>a.aspect===f.hfe))return false;
    if(f.aut&&e.autonomy_level!==f.aut)return false;
    if(f.hog&&!(e.hog_failure_classes||[]).includes(f.hog))return false;
    if(f.src&&e.failure_source!==f.src)return false;
    if(f.hed&&e.hedonomic_level!==f.hed)return false;
    if(f.perf&&e.perf_relevance!==f.perf)return false;
    if(q){const hay=[e.title_he,e.summary_he,e.robot_model,e.manufacturer,e.country,e.lesson_he,label("robot_type",e.robot_type),...(e.failure_modes||[]).map(v=>label("failure_modes",v)),...(e.sources||[]).map(s=>s.publisher+" "+s.title)].join(" ").toLowerCase();if(!expandQ(q).every(alts=>alts.some(t=>hay.includes(t.toLowerCase()))))return false;}
    return true;
  });
  const sort=$("#f-sort").value;
  out.sort((a,b)=>sort==="date_desc"?String(b.incident_date||"").localeCompare(String(a.incident_date||""))
    :sort==="date_asc"?String(a.incident_date||"9999").localeCompare(String(b.incident_date||"9999"))
    :sort==="sources"?(b.sources?.length||0)-(a.sources?.length||0)
    :(SEV_RANK[b.severity]-SEV_RANK[a.severity])||String(b.incident_date||"").localeCompare(String(a.incident_date||"")));
  return out;
}
function render(){
  const rows=filtered();
  $("#result-count").textContent=`${rows.length} מתוך ${DATA.length} אירועים`;
  $("#empty").hidden=rows.length>0;
  $("#grid").innerHTML=rows.map(e=>`
   <article class="card" data-id="${esc(e.id)}" tabindex="0" role="button" aria-label="${esc(e.title_he)}">
    ${cardMedia(e)}
    <div class="card-body">
      <div class="badges">
        <button type="button" class="badge sev-${esc(e.severity)}" data-filter="f-severity" data-value="${esc(e.severity)}" title="סנן לפי חומרה זו">${icon(SEV_ICON[e.severity]||"warn")}${esc(label("severity",e.severity))}</button>
        <button type="button" class="badge auth-${esc(e.authenticity)}" data-filter="f-auth" data-value="${esc(e.authenticity)}" title="סנן לפי אותנטיות זו">${icon(AUTH_ICON[e.authenticity]||"real")}${esc(label("authenticity",e.authenticity))}</button>
        <button type="button" class="badge robot" data-filter="f-robot" data-value="${esc(e.robot_type)}" title="הצג רק ${esc(label("robot_type",e.robot_type))}">${icon(e.robot_type)}${esc(label("robot_type",e.robot_type))}</button>${e.hog_primary_class?`<button type="button" class="badge hog" data-filter="f-hog" data-value="${esc(e.hog_primary_class)}" title="סנן לפי טקסונומיית הוניג–אורון־גלעד">${esc(HOG_LABELS[e.hog_primary_class]||e.hog_primary_class)}</button>`:""}${e.investigation?`<span class="badge inv">${esc(INV_LABELS[e.investigation.status]||"תחקיר")}</span>`:""}
      </div>
      <h2>${esc(e.title_he)}</h2><p>${esc(e.summary_he)}</p>
      <div class="badges">${(e.failure_modes||[]).slice(0,3).map(v=>`<button type="button" class="badge" data-filter="f-failure" data-value="${esc(v)}" title="סנן לפי כשל זה">${esc(label("failure_modes",v))}</button>`).join("")}</div>
      <div class="meta"><span>${esc(e.country||"מדינה לא ידועה")}</span><span>${esc(e.incident_date||"תאריך לא ידוע")}</span></div>
    </div>
   </article>`).join("");
  document.querySelectorAll(".card").forEach(c=>{
    c.addEventListener("click",()=>openDetail(c.dataset.id));
    c.addEventListener("keydown",ev=>{if(ev.key==="Enter")openDetail(c.dataset.id);});
  });
}
function igEmbed(url){const m=String(url).match(/instagram\.com\/(reel|p|tv)\/([\w-]+)/);return m?`https://www.instagram.com/${m[1]}/${m[2]}/embed`:null;}
function playerHtml(src){
  if(!src)return "";
  const id=ytId(src.url);
  if(id)return `<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0" title="YouTube video" allowfullscreen loading="lazy" allow="accelerometer; autoplay; encrypted-media; picture-in-picture"></iframe></div>`;
  if(src.platform==="facebook")return `<div class="embed"><iframe src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(src.url)}&show_text=false&width=720" title="Facebook video" allowfullscreen loading="lazy" allow="autoplay; encrypted-media; picture-in-picture"></iframe></div>`;
  const tk=String(src.url).match(/tiktok\.com\/@[\w.]+\/video\/(\d+)/);
  if(tk)return `<div class="embed embed-ig"><iframe src="https://www.tiktok.com/embed/v2/${tk[1]}" title="TikTok video" allowfullscreen loading="lazy"></iframe></div>`;
  const ig=igEmbed(src.url);
  if(ig)return `<div class="embed embed-ig"><iframe src="${ig}" title="Instagram video" allowfullscreen loading="lazy"></iframe></div>`;
  return `<p><a href="${esc(src.url)}" target="_blank" rel="noopener">פתח את הסרטון במקור ↗</a></p>`;
}
function embedHtml(e){
  const srcs=e.sources||[];if(!srcs.length)return "";
  const first=srcs.find(s=>ytId(s.url))||srcs[0];
  const btns=srcs.map((s,i)=>`<button class="src-btn${s===first?" active":""}" data-src-idx="${i}">▶ ${esc(s.platform)}${s.publisher?" · "+esc(s.publisher):""}</button>`).join("");
  return `<div class="player-wrap"><div id="player-slot">${playerHtml(first)}</div><div class="src-btns">${btns}</div></div>`;
}
function wirePlayer(e){
  document.querySelectorAll(".src-btn").forEach(b=>b.addEventListener("click",()=>{
    document.querySelectorAll(".src-btn").forEach(x=>x.classList.remove("active"));b.classList.add("active");
    document.querySelector("#player-slot").innerHTML=playerHtml((e.sources||[])[+b.dataset.srcIdx]);
  }));
}

function hfeHtml(e){
  if(!e.investigation&&!(e.hfe_aspects||[]).length)return "";
  const inv=e.investigation||{};
  const aspects=(e.hfe_aspects||[]).map(a=>`<li><span class="badge ${a.basis==="cited"?"hfe-cited":"hfe-analyzed"}">${a.basis==="cited"?"צוטט":"נותח"}</span> <strong>${esc(HFE_LABELS[a.aspect]||a.aspect)}</strong> — ${esc(a.evidence_he||"")}${a.citation_url?` <a href="${esc(a.citation_url)}" target="_blank" rel="noopener">מקור ↗</a>`:""}</li>`).join("");
  const cites=(inv.citations||[]).map(c=>`<li>[${esc(c.type||"")}] <a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title||c.url)}</a>${c.publisher?` — ${esc(c.publisher)}`:""}</li>`).join("");
  return `<section class="hfe"><h3>תחקיר והנדסת אנוש</h3>
    <p><span class="badge inv">${esc(INV_LABELS[inv.status]||inv.status||"")}</span>${(inv.bodies||[]).length?` <span class="muted">${esc(inv.bodies.join(" · "))}</span>`:""}</p>
    ${inv.findings_he?`<p>${esc(inv.findings_he)}</p>`:""}
    ${(inv.root_causes_he||[]).length?`<p><strong>גורמי שורש:</strong></p><ul>${inv.root_causes_he.map(r=>`<li>${esc(r)}</li>`).join("")}</ul>`:""}
    ${aspects?`<p><strong>היבטי הנדסת אנוש</strong> <span class="muted">(צוטט = נדון במפורש בתחקיר/מקור · נותח = הסקה שלנו מהעובדות)</span></p><ul class="hfe-list">${aspects}</ul>`:""}
    ${(e.standards||[]).length?`<p><strong>תקנים רלוונטיים:</strong> ${e.standards.map(x=>esc(x.name)).join(" · ")}</p>`:""}
    ${(e.controls_recommended_he||[]).length?`<p><strong>בקרות מומלצות:</strong></p><ul>${e.controls_recommended_he.map(r=>`<li>${esc(r)}</li>`).join("")}</ul>`:""}
    ${cites?`<p><strong>מקורות תחקיר:</strong></p><ul class="src-list">${cites}</ul>`:""}
  </section>`;
}
function openDetail(id){
  const e=DATA.find(x=>x.id===id);if(!e)return;
  const kv=[["סוג רובוט",label("robot_type",e.robot_type)],["דגם / יצרן",[e.manufacturer,e.robot_model].filter(Boolean).join(" ")||"לא ידוע"],
   ["סוגי כשל",(e.failure_modes||[]).map(v=>label("failure_modes",v)).join(", ")],
   ["חומרה",label("severity",e.severity)],["אותנטיות",label("authenticity",e.authenticity)],["אימות",label("verification",e.verification)],
   ["סביבה",label("environment",e.environment)],["מדינה",e.country||"לא ידועה"],["תאריך אירוע",e.incident_date||"לא ידוע"],
   ["ביטחון בסיווג",e.confidence||"—"],["רמת אוטונומיה",(AUTONOMY_LABELS[e.autonomy_level]||e.autonomy_level||"—")+(e.autonomy_evidence?` (${e.autonomy_evidence})`:"")]];
  $("#detail").innerHTML=`<div class="detail-body">
    <button class="close" onclick="document.querySelector('#detail').close();history.replaceState(null,'',location.pathname)" aria-label="סגירה">✕</button><button class="share-btn" onclick="navigator.clipboard&&navigator.clipboard.writeText(location.href);this.textContent='הקישור הועתק ✓'">העתק קישור לאירוע</button>
    <div class="badges"><button type="button" class="badge sev-${esc(e.severity)}" data-filter="f-severity" data-value="${esc(e.severity)}" title="סנן לפי חומרה זו">${icon(SEV_ICON[e.severity]||"warn")}${esc(label("severity",e.severity))}</button><button type="button" class="badge auth-${esc(e.authenticity)}" data-filter="f-auth" data-value="${esc(e.authenticity)}" title="סנן לפי אותנטיות זו">${icon(AUTH_ICON[e.authenticity]||"real")}${esc(label("authenticity",e.authenticity))}</button></div>
    <h2>${esc(e.title_he)}</h2><p>${esc(e.summary_he)}</p>
    ${embedHtml(e)}
    ${e.lesson_he?`<p class="lesson"><strong>לקח בטיחותי:</strong> ${esc(e.lesson_he)}</p>`:""}
    <dl class="kv">${kv.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
    ${e.notes?`<p><strong>הערות ראיות:</strong> ${esc(e.notes)}</p>`:""}
    ${hfeHtml(e)}
    ${(e.official_refs||[]).length?`<h3>הצלבה מול מאגרים רשמיים/מוכרים</h3><ul class="src-list">${e.official_refs.map(r=>`<li>[${esc(r.database||"")}] <a href="${esc(r.url||"#")}" target="_blank" rel="noopener">${esc(r.title||r.database||"רשומה")}</a>${r.discrepancies_he?` — ${esc(r.discrepancies_he)}`:""}</li>`).join("")}</ul>`:""}
    <h3>סרטוני מקור</h3>
    <ul class="src-list">${(e.sources||[]).map(s=>`<li>[${esc(s.platform)}] <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title||s.publisher||s.url)}</a>${s.publisher?` — ${esc(s.publisher)}`:""}</li>`).join("")}</ul>
    ${(e.corroboration_urls||[]).length?`<h3>מקורות מאמתים</h3><ul class="src-list">${e.corroboration_urls.map(u=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a></li>`).join("")}</ul>`:""}
  </div>`;
  history.replaceState(null,"","#event="+encodeURIComponent(e.id));$("#detail").showModal();wirePlayer(e);
}
async function init(){
  const res=await fetch("data/incidents.json");const doc=await res.json();
  DATA=doc.incidents||doc;META=doc.meta||{};
  fillSelect("#f-robot","robot_type",counts("robot_type",e=>[e.robot_type]).map(x=>x[0]));
  fillSelect("#f-failure","failure_modes",counts("failure_modes",e=>e.failure_modes||[]).map(x=>x[0]));
  fillSelect("#f-auth","authenticity",Object.keys(LABELS.authenticity));
  fillSelect("#f-severity","severity",Object.keys(LABELS.severity));
  fillSelect("#f-verification","verification",Object.keys(LABELS.verification));
  $("#f-autonomy").innerHTML=`<option value="">הכול</option>`+counts("aut",e=>[e.autonomy_level]).map(([v,n])=>`<option value="${esc(v)}">${esc(AUTONOMY_LABELS[v]||v)} (${n})</option>`).join("");
  $("#f-hog").innerHTML=`<option value="">הכול</option>`+counts("hog",e=>e.hog_failure_classes||[]).map(([v,n])=>`<option value="${esc(v)}">${esc(HOG_LABELS[v]||v)} (${n})</option>`).join("");
  $("#f-source").innerHTML=`<option value="">הכול</option>`+counts("src",e=>[e.failure_source]).map(([v,n])=>`<option value="${esc(v)}">${esc(SOURCE_LABELS[v]||v)} (${n})</option>`).join("");
  $("#f-hedonomic").innerHTML=`<option value="">הכול</option>`+counts("hed",e=>[e.hedonomic_level]).map(([v,n])=>`<option value="${esc(v)}">${esc(HEDONOMIC_LABELS[v]||v)} (${n})</option>`).join("");
  $("#f-perf").innerHTML=`<option value="">הכול</option>`+counts("perf",e=>[e.perf_relevance]).map(([v,n])=>`<option value="${esc(v)}">${esc(PERF_LABELS[v]||v)} (${n})</option>`).join("");
  $("#f-hfe").innerHTML=`<option value="">הכול</option>`+counts("hfe",e=>(e.hfe_aspects||[]).map(a=>a.aspect)).map(([v,n])=>`<option value="${esc(v)}">${esc(HFE_LABELS[v]||v)} (${n})</option>`).join("");
  renderStats();renderCharts();render();
  for(const id of ["#q","#f-robot","#f-failure","#f-auth","#f-severity","#f-verification","#f-platform","#f-hfe","#f-autonomy","#f-hog","#f-source","#f-hedonomic","#f-perf","#f-sort"])
    $(id).addEventListener("input",render);
  document.querySelectorAll("[data-quick]").forEach(b=>b.addEventListener("click",()=>{
    const k=b.dataset.quick;
    if(k==="reset"){for(const id of ["#q","#f-robot","#f-failure","#f-auth","#f-severity","#f-verification","#f-platform","#f-hfe"])$(id).value="";}
    if(k==="real"){$("#f-auth").innerHTML=`<option value="">הכול</option><option value="real_all">כל הצילום האמיתי</option>`+Object.keys(LABELS.authenticity).map(v=>`<option value="${v}">${label("authenticity",v)}</option>`).join("");$("#f-auth").value="real_all";}
    if(k==="harm"){$("#f-severity").value="minor_injury";}
    if(k==="humanoid"){$("#f-robot").value="humanoid";}
    if(k==="amr"){$("#f-robot").value="amr_agv";}
    render();
  }));
}
init().catch(err=>{$("#grid").innerHTML=`<p class="empty">שגיאה בטעינת הנתונים: ${esc(err.message)}</p>`;});

document.querySelectorAll("#nav-filter-btn,#bottom-filter-btn").forEach(b=>b.addEventListener("click",()=>{
  document.body.classList.toggle("filters-open");
  document.getElementById("controls").scrollIntoView({behavior:"smooth",block:"start"});
}));

(function(){
  const navIcon=(sel,name)=>{const el=document.querySelector(sel);if(el)el.insertAdjacentHTML("afterbegin",icon(name,"ic nav-ic"));};
  navIcon('[data-nav="top"]',"home");
  navIcon('[data-nav="grid"]',"grid");
  navIcon('#bottom-filter-btn',"filter");
  navIcon('[data-nav="charts"]',"autonomy");
  navIcon('[data-nav="search"]',"search");
  navIcon('#nav-filter-btn',"filter");
  const quickIcons={real:"real",harm:"harm",humanoid:"humanoid",amr:"amr_agv",reset:"up"};
  document.querySelectorAll("[data-quick]").forEach(b=>b.insertAdjacentHTML("afterbegin",icon(quickIcons[b.dataset.quick]||"filter")));
  const labelIcons={"f-robot":"humanoid","f-failure":"warn","f-auth":"real","f-severity":"fatal","f-verification":"check","f-autonomy":"autonomy","f-hfe":"grid","f-platform":"play","f-sort":"filter"};
  for(const [id,name] of Object.entries(labelIcons)){const sel=document.getElementById(id);const lab=sel&&sel.closest("label");if(lab)lab.insertAdjacentHTML("afterbegin",icon(name,"ic label-ic"));}
})();

// app-bar active state
(function(){
  const items=[...document.querySelectorAll(".appbar [data-nav]")];
  const setActive=id=>items.forEach(el=>el.classList.toggle("active",el.dataset.nav===id||(id==="controls"&&el.dataset.nav==="search")));
  const obs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)setActive(e.target.id);});},{rootMargin:"-30% 0px -60% 0px"});
  ["top","controls","charts","grid"].forEach(id=>{const el=document.getElementById(id);if(el)obs.observe(el);});
  items.forEach(el=>el.addEventListener("click",()=>setActive(el.dataset.nav)));
  setActive("top");
})();

// click a subcategory (badge / chart row) to filter
const GROUP_TO_SELECT={robot_type:"f-robot",failure_modes:"f-failure",authenticity:"f-auth",severity:"f-severity"};
function applySubFilter(selectId,value){
  const sel=document.getElementById(selectId);if(!sel)return;
  sel.value=sel.value===value?"":value;
  render();
  document.getElementById("grid").scrollIntoView({behavior:"smooth",block:"start"});
}
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-filter],[data-chart-group]");
  if(!b)return;
  ev.preventDefault();ev.stopPropagation();
  if(b.dataset.filter)applySubFilter(b.dataset.filter,b.dataset.value);
  else if(GROUP_TO_SELECT[b.dataset.chartGroup])applySubFilter(GROUP_TO_SELECT[b.dataset.chartGroup],b.dataset.value);
});

const PLAT_LABEL={youtube:"YouTube",facebook:"Facebook",instagram:"Instagram",linkedin:"LinkedIn",tiktok:"TikTok"};
function sourceThumb(e,src){
  if(e.preview&&src===e.sources[0])return `<img loading="lazy" alt="פריים מהסרטון: ${esc(e.title_he)}" src="${(window.PREVIEWS&&window.PREVIEWS[e.id])||esc(e.preview)}">`;
  const id=src&&ytId(src.url);
  if(id&&/youtube\.com\/shorts\//.test(src.url))return `<img loading="lazy" alt="תמונה מייצגת: ${esc(e.title_he)}" src="https://i.ytimg.com/vi/${id}/oardefault.jpg" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${id}/hqdefault.jpg'">`;
  if(id)return `<img loading="lazy" alt="תמונה מייצגת: ${esc(e.title_he)}" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg">`;
  return thumb(e);
}
function cardMedia(e,idx=0){
  const srcs=e.sources||[];const src=srcs[idx]||srcs[0];
  const nav=srcs.length>1?`<button type="button" class="thumb-nav prev" data-thumb-nav="-1" aria-label="סרטון קודם">‹</button>
    <button type="button" class="thumb-nav next" data-thumb-nav="1" aria-label="סרטון הבא">›</button>
    <span class="thumb-dots">${srcs.map((s,i)=>`<i class="${i===idx?"on":""}"></i>`).join("")}</span>`:"";
  return `<div class="thumb aspect-wide" data-src-idx="${idx}">${sourceThumb(e,src)}
    <button type="button" class="play" data-play aria-label="נגן סרטון בתוך הכרטיס">${icon("play","ic play-ic")}</button>
    ${nav}
    <span class="plat">${esc(PLAT_LABEL[src?.platform]||src?.platform||"")} · ${idx+1}/${srcs.length} סרטונים</span></div>`;
}

document.addEventListener("click",ev=>{
  const navBtn=ev.target.closest("[data-thumb-nav]");
  const playBtn=ev.target.closest("[data-play]");
  if(!navBtn&&!playBtn)return;
  ev.preventDefault();ev.stopPropagation();
  const card=ev.target.closest(".card");if(!card)return;
  const e=DATA.find(x=>x.id===card.dataset.id);if(!e)return;
  const thumbEl=card.querySelector(".thumb");
  let idx=Number(thumbEl?.dataset.srcIdx||0);
  if(navBtn){
    idx=(idx+Number(navBtn.dataset.thumbNav)+(e.sources.length))%e.sources.length;
    thumbEl.outerHTML=cardMedia(e,idx);
  }else if(playBtn){
    const src=e.sources[idx];
    thumbEl.innerHTML=playerHtml(src).replace('class="embed"','class="embed card-embed"').replace('class="embed embed-ig"','class="embed embed-ig card-embed"')
      +(e.sources.length>1?`<button type="button" class="thumb-nav prev" data-thumb-nav="-1" aria-label="סרטון קודם">‹</button><button type="button" class="thumb-nav next" data-thumb-nav="1" aria-label="סרטון הבא">›</button>`:"")
      +`<span class="plat">${esc(PLAT_LABEL[src?.platform]||"")} · ${idx+1}/${e.sources.length}</span>`;
    thumbEl.classList.add("playing");
  }
},true);

function srcAspect(src){
  if(!src)return "wide";
  if(/youtube\.com\/shorts\//.test(src.url))return "tall";
  if(/facebook\.com\/reel\//.test(src.url))return "tall";
  if(src.platform==="tiktok"||src.platform==="instagram")return "tall";
  return "wide";
}

window.addEventListener("load",()=>{const m=location.hash.match(/#event=([^&]+)/);if(m)setTimeout(()=>openDetail(decodeURIComponent(m[1])),600);});
