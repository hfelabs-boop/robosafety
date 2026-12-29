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
const INV_LABELS={official_report:"דוח חקירה רשמי",regulator_action:"פעולת רגולטור",court:"הליך משפטי",company_statement:"הצהרת חברה",media_only:"תקשורת בלבד",none_found:"לא נמצא תחקיר"};
const SEV_RANK={fatal:7,serious_injury:6,minor_injury:5,property_damage:4,near_miss:3,disruption:2,no_harm:1,unknown:0};
let DATA=[], META={};
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const label=(group,v)=>LABELS[group]?.[v]||v||"—";

function ytId(url){const m=String(url).match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);return m?m[1]:null;}
function thumb(e){
  for(const s of e.sources||[]){const id=ytId(s.url);if(id)return `<img loading="lazy" alt="" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg">`;}
  const icon={humanoid:"🧍",industrial_arm:"🦾",amr_agv:"🛒",delivery_robot:"📦",quadruped:"🐕",cobot:"🤖"}[e.robot_type]||"🤖";
  return `<span aria-hidden="true">${icon}</span>`;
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
    return `<div class="chart"><h3>${title}</h3>${rows.map(([v,n])=>`<div class="bar-row"><span>${esc(label(group,v))}</span><div class="bar"><i style="width:${Math.round(n/max*100)}%"></i></div><span>${n}</span></div>`).join("")}</div>`;
  }).join("");
}
function filtered(){
  const q=$("#q").value.trim().toLowerCase();
  const f={robot:$("#f-robot").value,failure:$("#f-failure").value,auth:$("#f-auth").value,sev:$("#f-severity").value,ver:$("#f-verification").value,plat:$("#f-platform").value,hfe:$("#f-hfe").value,aut:$("#f-autonomy").value};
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
    if(q){const hay=[e.title_he,e.summary_he,e.robot_model,e.manufacturer,e.country,e.lesson_he,label("robot_type",e.robot_type),...(e.failure_modes||[]).map(v=>label("failure_modes",v)),...(e.sources||[]).map(s=>s.publisher+" "+s.title)].join(" ").toLowerCase();if(!hay.includes(q))return false;}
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
    <div class="thumb">${thumb(e)}<span class="play" aria-hidden="true">▶</span><span class="plat">${platforms(e).map(p=>p==="youtube"?"YouTube":p==="instagram"?"Instagram":p==="linkedin"?"LinkedIn":p==="tiktok"?"TikTok":"Facebook").join(" + ")} · ${e.sources?.length||0} סרטונים</span></div>
    <div class="card-body">
      <div class="badges">
        <span class="badge sev-${esc(e.severity)}">${esc(label("severity",e.severity))}</span>
        <span class="badge auth-${esc(e.authenticity)}">${esc(label("authenticity",e.authenticity))}</span>
        <span class="badge">${esc(label("robot_type",e.robot_type))}</span>${e.investigation?`<span class="badge inv">${esc(INV_LABELS[e.investigation.status]||"תחקיר")}</span>`:""}
      </div>
      <h2>${esc(e.title_he)}</h2><p>${esc(e.summary_he)}</p>
      <div class="badges">${(e.failure_modes||[]).slice(0,3).map(v=>`<span class="badge">${esc(label("failure_modes",v))}</span>`).join("")}</div>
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
    <button class="close" onclick="document.querySelector('#detail').close()" aria-label="סגירה">✕</button>
    <div class="badges"><span class="badge sev-${esc(e.severity)}">${esc(label("severity",e.severity))}</span><span class="badge auth-${esc(e.authenticity)}">${esc(label("authenticity",e.authenticity))}</span></div>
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
  $("#detail").showModal();wirePlayer(e);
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
  $("#f-hfe").innerHTML=`<option value="">הכול</option>`+counts("hfe",e=>(e.hfe_aspects||[]).map(a=>a.aspect)).map(([v,n])=>`<option value="${esc(v)}">${esc(HFE_LABELS[v]||v)} (${n})</option>`).join("");
  renderStats();renderCharts();render();
  for(const id of ["#q","#f-robot","#f-failure","#f-auth","#f-severity","#f-verification","#f-platform","#f-hfe","#f-autonomy","#f-sort"])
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
